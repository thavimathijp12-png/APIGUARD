import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select } from '@/components/common';
import { TEAM_ROLES, TEAM_WORKSPACES } from '@/data/teamData';

const memberSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().email('Enter a valid email address.'),
  jobTitle: z.string().trim().min(2, 'Job title is required.'),
  role: z.enum(TEAM_ROLES),
  workspace: z.string().min(1, 'Select a workspace.'),
});

export function TeamMemberForm({ isOpen, onClose, onSave, initialData = null }) {
  const isEditing = Boolean(initialData);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      email: '',
      jobTitle: '',
      role: 'Developer',
      workspace: TEAM_WORKSPACES[0],
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        name: initialData.name || '',
        email: initialData.email || '',
        jobTitle: initialData.jobTitle || '',
        role: initialData.role || 'Developer',
        workspace: initialData.workspace || TEAM_WORKSPACES[0],
      });
    } else {
      reset({
        name: '',
        email: '',
        jobTitle: '',
        role: 'Developer',
        workspace: TEAM_WORKSPACES[0],
      });
    }
  }, [isOpen, initialData, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={isEditing ? 'Edit Team Member' : 'Add Team Member'}
      description="Manage simulated workspace membership and RBAC role assignment."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" form="team-member-form">
            {isEditing ? 'Save Changes' : 'Add Member'}
          </Button>
        </>
      }
    >
      <form id="team-member-form" onSubmit={handleSubmit(onSave)} className="space-y-4" noValidate>
        <Input
          label="Full Name"
          required
          placeholder="e.g. Kavindi Perera"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="member@example.internal"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Job Title"
          required
          placeholder="e.g. QA Automation Engineer"
          error={errors.jobTitle?.message}
          {...register('jobTitle')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Role"
            required
            options={TEAM_ROLES.map((r) => ({ value: r, label: r }))}
            error={errors.role?.message}
            {...register('role')}
          />
          <Select
            label="Workspace"
            required
            options={TEAM_WORKSPACES.map((w) => ({ value: w, label: w }))}
            error={errors.workspace?.message}
            {...register('workspace')}
          />
        </div>
      </form>
    </Modal>
  );
}

export default TeamMemberForm;
