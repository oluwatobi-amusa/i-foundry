import { Loader2, LogOut } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useParticipantSignOut } from "@/hooks/use-participant-sign-out";
import { cn } from "@/lib/utils";

type SignOutButtonProps = {
  hasUnsavedChanges?: boolean;
  className?: string;
  wrapperClassName?: string;
  errorClassName?: string;
  label?: string;
  loadingLabel?: string;
  showIcon?: boolean;
  role?: React.AriaRole;
};

export function SignOutButton({
  hasUnsavedChanges = false,
  className,
  wrapperClassName,
  errorClassName,
  label = "Sign out",
  loadingLabel = "Signing out...",
  showIcon = false,
  role,
}: SignOutButtonProps) {
  const { signOut, busy, error } = useParticipantSignOut();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className={cn("inline-flex flex-col items-end", wrapperClassName)}>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            disabled={busy}
            aria-label="Sign out"
            aria-busy={busy}
            role={role}
            className={className}
            onClick={(event) => {
              if (!hasUnsavedChanges) {
                event.preventDefault();
                void signOut();
              }
            }}
          >
            {busy ? <Loader2 className="animate-spin" /> : showIcon ? <LogOut /> : null}
            {busy ? loadingLabel : label}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes. Sign out anyway?</AlertDialogTitle>
            <AlertDialogDescription>
              Your unsaved registration changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={() => {
                void signOut();
              }}
            >
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {error && (
        <p role="alert" className={cn("mt-2 text-sm text-destructive", errorClassName)}>
          {error}
        </p>
      )}
    </div>
  );
}
