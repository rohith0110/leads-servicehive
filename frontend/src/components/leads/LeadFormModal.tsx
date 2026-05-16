import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { LeadSource, LeadStatus, type Lead, type LeadFormValues } from '@/types';

interface LeadFormModalProps {
  isOpen: boolean;
  initialLead: Lead | null;
  isSubmitting: boolean;
  serverErrors: Record<string, string[]> | null;
  onClose: () => void;
  onSubmit: (values: LeadFormValues) => void;
}

type FieldErrors = Partial<Record<keyof LeadFormValues, string>>;

const EMPTY: LeadFormValues = {
  name: '',
  email: '',
  status: LeadStatus.NEW,
  source: LeadSource.WEBSITE,
  notes: '',
};

const statusOptions = Object.values(LeadStatus).map((s) => ({ value: s, label: s }));
const sourceOptions = Object.values(LeadSource).map((s) => ({ value: s, label: s }));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: LeadFormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (values.notes.length > 1000) errors.notes = 'Notes must be 1000 characters or fewer';
  return errors;
}

export function LeadFormModal({
  isOpen,
  initialLead,
  isSubmitting,
  serverErrors,
  onClose,
  onSubmit,
}: LeadFormModalProps): JSX.Element {
  const [values, setValues] = useState<LeadFormValues>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (isOpen) {
      setValues(
        initialLead
          ? {
              name: initialLead.name,
              email: initialLead.email,
              status: initialLead.status,
              source: initialLead.source,
              notes: initialLead.notes,
            }
          : EMPTY,
      );
      setErrors({});
    }
  }, [isOpen, initialLead]);

  const setField = <K extends keyof LeadFormValues>(key: K, value: LeadFormValues[K]): void => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit({ ...values, name: values.name.trim(), email: values.email.trim().toLowerCase() });
  };

  const fieldError = (key: keyof LeadFormValues): string | undefined =>
    errors[key] ?? serverErrors?.[key]?.[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialLead ? 'Edit Lead' : 'Create New Lead'}
      description={
        initialLead ? 'Update the lead details below.' : 'Add a new lead to your pipeline.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Full Name"
          placeholder="e.g. Rahul Sharma"
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
          error={fieldError('name')}
          autoFocus
        />
        <Input
          label="Email"
          type="email"
          placeholder="e.g. rahul@example.com"
          value={values.email}
          onChange={(e) => setField('email', e.target.value)}
          error={fieldError('email')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Status"
            value={values.status}
            options={statusOptions}
            onChange={(e) => setField('status', e.target.value as LeadFormValues['status'])}
            error={fieldError('status')}
          />
          <Select
            label="Source"
            value={values.source}
            options={sourceOptions}
            onChange={(e) => setField('source', e.target.value as LeadFormValues['source'])}
            error={fieldError('source')}
          />
        </div>
        <Textarea
          label="Notes (optional)"
          placeholder="Any context about this lead…"
          value={values.notes}
          onChange={(e) => setField('notes', e.target.value)}
          error={fieldError('notes')}
        />
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {initialLead ? 'Save Changes' : 'Create Lead'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
