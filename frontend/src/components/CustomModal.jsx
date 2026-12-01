import { Fragment } from 'react'
import { Button, Modal } from '@heroui/react'
import { Rocket } from 'lucide-react'

// Extended size mapping for Hero UI v3 modals
const MODAL_SIZE_MAP = {
  xs: 'max-w-xs',
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl sm:max-w-xl w-full',
  '2xl': 'max-w-2xl sm:max-w-2xl w-full',
  '3xl': 'max-w-3xl sm:max-w-3xl w-full',
  '4xl': 'max-w-4xl sm:max-w-4xl w-full',
  '5xl': 'max-w-5xl sm:max-w-5xl w-full',
  full: 'max-w-full',
  cover: 'max-w-full',
}

function CustomModal({
  ModalSize = 'md',
  size,
  ModalHeading = 'Modal Heading',
  ModalDescription,
  ModalBody,
  ModalBodySubmit,
  triggerText,
  triggerButton,
  isOpen,
  onOpenChange,
  defaultOpen,
  isDismissable = true,
  icon: Icon = Rocket,
  onSubmit,
  onClose,
  showCloseButton = true,
  closeText = 'Cancel',
  isSaving = false,
  className = '',
  children,
}) {
  const resolvedSize = (size || ModalSize || 'md').toLowerCase()
  const customSizeClass = MODAL_SIZE_MAP[resolvedSize] || (resolvedSize === 'xl' ? 'max-w-xl sm:max-w-xl w-full' : '')
  const ContentWrapper = onSubmit ? 'form' : Fragment
  const wrapperProps = onSubmit
    ? { onSubmit, className: 'flex min-h-0 flex-1 flex-col gap-5' }
    : {}

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
      {triggerButton !== null && (triggerButton || (triggerText ? <Button variant="secondary">{triggerText}</Button> : null))}
      <Modal.Backdrop variant="blur" isDismissable={isDismissable}>
        <Modal.Container scroll="inside" size={resolvedSize} className="w-full sm:w-full">
          <Modal.Dialog className={`max-h-[90vh] w-full rounded-2xl bg-white shadow-2xl ${customSizeClass} ${className}`}>
            <Modal.CloseTrigger isDisabled={isSaving} />
            <ContentWrapper {...wrapperProps}>
              <Modal.Header className="shrink-0 flex-row items-start gap-3.5 pr-10">
                {Icon && (
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                    <Icon size={20} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <Modal.Heading className="text-xl font-semibold leading-snug text-slate-900">
                    {ModalHeading}
                  </Modal.Heading>
                  {ModalDescription && (
                    <p className="mt-1 text-sm text-slate-500">{ModalDescription}</p>
                  )}
                </div>
              </Modal.Header>
              <Modal.Body className="grid gap-4  items-start px-1 py-1 sm:grid-cols-2">
                {ModalBody || children}
              </Modal.Body>
              <Modal.Footer className="shrink-0 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                {showCloseButton && (
                  <Button
                    type="button"
                    variant="secondary"
                    slot={onClose ? undefined : 'close'}
                    onPress={onClose}
                    isDisabled={isSaving}
                  >
                    {closeText}
                  </Button>
                )}
                {ModalBodySubmit}
              </Modal.Footer>
            </ContentWrapper>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

export default CustomModal
