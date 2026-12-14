"use client";

import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import AppButton from "@/components/AppButton";

interface CalibrationConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

const CalibrationConfirmDialog = ({
  isOpen,
  onConfirm,
  onCancel,
  title = "Tem certeza ?",
  description = "Atenção! Esse processo irá iniciar o modo de calibração do sensor. Certifique-se de que o dispositivo está corretamente conectado antes de prosseguir.",
  confirmLabel = "Sim",
  cancelLabel = "Não",
}: CalibrationConfirmDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-sm w-[90%] gap-6">
        <div className="flex justify-center">
          <div className="rounded-full bg-amber-100 p-4">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
          </div>
        </div>

        <DialogHeader className="text-center">
          <DialogTitle className="text-lg">{title}</DialogTitle>
          <DialogDescription className="text-sm leading-6">
            {description}
          </DialogDescription>
        </DialogHeader>

        {/*Adicionar ou dialogHeader com a finalidade confirmar a interrupção da calibração, tanto pelo botão quanto pela tentativa sair da pagina pelo modal de navegação*/}

        <div className="flex gap-3 flex-col">
          <AppButton
            onClick={onConfirm}
            className="w-full"
            size="lg"
          >
            {confirmLabel}
          </AppButton>
          <AppButton
            variant="outline"
            onClick={onCancel}
            className="w-full"
            size="lg"
          >
            {cancelLabel}
          </AppButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CalibrationConfirmDialog;
