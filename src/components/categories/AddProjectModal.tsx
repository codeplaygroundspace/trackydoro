'use client';

import { Modal } from '@/components/ui';
import { useStore } from '@/store/useStore';

import { CategoryForm } from './CategoryForm';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called with the new project's id after it is added. */
  onAdded?: (categoryId: string) => void;
}

/** The "Add New Project" modal, shared by the timer and analytics pages. */
export function AddProjectModal({ isOpen, onClose, onAdded }: AddProjectModalProps) {
  const addCategory = useStore((state) => state.addCategory);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 className="text-xl font-semibold mb-4">Add New Project</h3>
      <CategoryForm
        onSubmit={(name, colorKey, target) => {
          const id = addCategory(name, colorKey, target);
          onAdded?.(id);
          onClose();
        }}
        onCancel={onClose}
      />
    </Modal>
  );
}
