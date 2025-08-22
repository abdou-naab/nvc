import React, { useEffect, useRef, useState } from "react";
import { UseFormReturn } from "react-hook-form";

export interface TriggerProps {
  ref: React.Ref<any> | undefined;
  onClick?: () => void;
  onDoubleClick?: () => void;
}
export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
interface DialogHookResult {
  triggerProps: TriggerProps;
  dialogProps: DialogProps;
  doubleClickProps: TriggerProps;
  trigger: () => void;
  dismiss: () => void;
}

export function useDialog(form?: UseFormReturn<any>) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (form) {
      form.reset();
    }
  }, [isOpen]);

  function trigger() {
    setTimeout(() => {
      setIsOpen(true);
    }, 190);
  }

  function dismiss() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }
  return {
    triggerProps: {
      ref: triggerRef,
      onClick: trigger,
    },
    doubleClickProps: {
      ref: triggerRef,
      onDoubleClick: trigger,
    },
    dialogProps: {
      open: isOpen,
      onOpenChange: (open) => {
        if (open) trigger();
        else dismiss();
      },
    },
    trigger,
    dismiss,
  } as DialogHookResult;
}
