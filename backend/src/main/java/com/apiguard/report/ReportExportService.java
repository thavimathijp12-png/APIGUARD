package com.apiguard.report;

import com.apiguard.analytics.AnalyticsDtos;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;

@Service
public class ReportExportService {

    /**
     * Generates a CSV report with spreadsheet formula-injection neutralization.
     */
    public byte[] exportCsv(String reportTitle, AnalyticsDtos.AnalyticsOverviewResponse overview) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8);
             CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT.builder()
                     .setHeader("API Name", "Method", "Checks", "Avg ms", "Min ms", "Max ms",
                             "P95 ms", "P99 ms", "Success Rate %", "Error Rate %")
                     .build())) {
            for (AnalyticsDtos.EndpointPerformanceRow row : overview.endpointComparisons()) {
                printer.printRecord(
                        sanitizeCsvCell(row.name()),
                        sanitizeCsvCell(row.method()),
                        row.checkCount(),
                        row.avgResponseTimeMs(),
                        row.minResponseTimeMs(),
                        row.maxResponseTimeMs(),
                        row.p95ResponseTimeMs(),
                        row.p99ResponseTimeMs(),
                        row.successRate(),
                        row.errorRate()
                );
            }
            printer.flush();
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Failed to generate CSV export", e);
        }
    }

    /**
     * Generates a clean PDF report using OpenPDF (no secrets or credentials included).
     */
    public byte[] exportPdf(String reportTitle, String period, AnalyticsDtos.AnalyticsOverviewResponse overview) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document();
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(25, 35, 70));
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.BLACK);

            doc.add(new Paragraph("APIGUARD — " + reportTitle, titleFont));
            doc.add(new Paragraph("Generated (UTC): " + Instant.now() + "   |   Window: " + period, subFont));
            doc.add(new Paragraph(" "));

            doc.add(new Paragraph(String.format(
                    "Checks: %d   |   Avg: %.2f ms   |   P95: %.2f ms   |   P99: %.2f ms   |   Success: %.2f%%   |   Error: %.2f%%",
                    overview.sampleCount(), overview.avgResponseTimeMs(), overview.p95LatencyMs(),
                    overview.p99LatencyMs(), overview.successRate(), overview.errorRate()
            ), subFont));
            doc.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(new float[]{3.2f, 1.1f, 1.0f, 1.1f, 1.1f, 1.1f, 1.2f});
            table.setWidthPercentage(100);

            String[] headers = {"API Endpoint", "Method", "Checks", "Avg ms", "P95 ms", "P99 ms", "Error %"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, headerFont));
                cell.setBackgroundColor(new Color(45, 55, 115));
                cell.setPadding(6f);
                table.addCell(cell);
            }

            List<AnalyticsDtos.EndpointPerformanceRow> rows = overview.endpointComparisons();
            if (rows.isEmpty()) {
                PdfPCell empty = new PdfPCell(new Phrase("No monitoring records available for this period.", cellFont));
                empty.setColspan(headers.length);
                empty.setPadding(8f);
                table.addCell(empty);
            } else {
                for (AnalyticsDtos.EndpointPerformanceRow row : rows) {
                    table.addCell(new Phrase(row.name() != null ? row.name() : "", cellFont));
                    table.addCell(new Phrase(row.method() != null ? row.method() : "", cellFont));
                    table.addCell(new Phrase(String.valueOf(row.checkCount()), cellFont));
                    table.addCell(new Phrase(String.valueOf(row.avgResponseTimeMs()), cellFont));
                    table.addCell(new Phrase(String.valueOf(row.p95ResponseTimeMs()), cellFont));
                    table.addCell(new Phrase(String.valueOf(row.p99ResponseTimeMs()), cellFont));
                    table.addCell(new Phrase(String.valueOf(row.errorRate()), cellFont));
                }
            }
            doc.add(table);

            doc.add(new Paragraph(" "));
            doc.add(new Paragraph("Insights:", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.BLACK)));
            for (String insight : overview.insights()) {
                doc.add(new Paragraph("• " + insight, cellFont));
            }

            doc.close();
            return out.toByteArray();
        } catch (DocumentException | IOException e) {
            throw new IllegalStateException("Failed to generate PDF export", e);
        }
    }

    static String sanitizeCsvCell(String value) {
        if (value == null) return "";
        if (!value.isEmpty()) {
            char first = value.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                return "'" + value;
            }
        }
        return value;
    }
}
