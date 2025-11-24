"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BuildingIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useDormitoryOptions } from "@/features/dormitories/hooks/use-dormitory-options";
import { apiClient } from "@/lib/api/client";
import { userQueryKeys } from "../hooks/query-keys";
import type { User } from "../types";

type AssignDormitoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
};

export function AssignDormitoryDialog({ open, onOpenChange, user }: AssignDormitoryDialogProps) {
  const queryClient = useQueryClient();
  const { data: dormitoryOptions, isLoading: isDormLoading } = useDormitoryOptions();
  const [selectedDormId, setSelectedDormId] = useState<string>("");

  const assignedDormIds = user?.dormitories?.map((d) => d.id) ?? [];
  const availableDorms = dormitoryOptions?.filter((d) => !assignedDormIds.includes(d.id)) ?? [];

  const assignMutation = useMutation({
    mutationFn: async ({ dormId, userId }: { dormId: string; userId: string }) => {
      await apiClient.post(`/dormitories/${dormId}/users`, { user_id: userId });
    },
    onSuccess: () => {
      notifySuccess("Dormitory berhasil di-assign");
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
      if (user) {
        queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(user.id) });
      }
      setSelectedDormId("");
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal assign dormitory"),
  });

  const removeMutation = useMutation({
    mutationFn: async ({ dormId, userId }: { dormId: string; userId: string }) => {
      await apiClient.delete(`/dormitories/${dormId}/users/${userId}`);
    },
    onSuccess: () => {
      notifySuccess("Dormitory berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
      if (user) {
        queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(user.id) });
      }
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal menghapus dormitory"),
  });

  const handleAssign = () => {
    if (!user || !selectedDormId) return;
    assignMutation.mutate({ dormId: selectedDormId, userId: user.id });
  };

  const handleRemove = (dormId: string) => {
    if (!user) return;
    removeMutation.mutate({ dormId, userId: user.id });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BuildingIcon className="size-5" />
            Assign Dormitories
          </DialogTitle>
          <DialogDescription>
            Kelola dormitory access untuk user <span className="font-semibold">{user?.username}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Assignments */}
          <div className="space-y-2">
            <Label>Assigned Dormitories</Label>
            {user?.dormitories && user.dormitories.length > 0 ? (
              <div className="grid gap-2">
                {user.dormitories.map((dorm) => (
                  <Card key={dorm.id} className="border-dashed">
                    <CardContent className="flex items-center justify-between p-3">
                      <div className="flex items-center gap-2">
                        <BuildingIcon className="size-4 text-muted-foreground" />
                        <span className="font-medium">{dorm.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemove(dorm.id)}
                        disabled={removeMutation.isPending}
                      >
                        <XIcon className="size-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No dormitories assigned</p>
            )}
          </div>

          {/* Add New Assignment */}
          <div className="space-y-2">
            <Label>Add Dormitory</Label>
            <div className="flex gap-2">
              <Select
                value={selectedDormId}
                onValueChange={setSelectedDormId}
                disabled={isDormLoading || availableDorms.length === 0}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select dormitory" />
                </SelectTrigger>
                <SelectContent>
                  {availableDorms.map((dorm) => (
                    <SelectItem key={dorm.id} value={dorm.id}>
                      {dorm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAssign}
                disabled={!selectedDormId || assignMutation.isPending}
              >
                {assignMutation.isPending ? "Adding..." : "Add"}
              </Button>
            </div>
            {availableDorms.length === 0 && (
              <p className="text-xs text-muted-foreground">
                All dormitories have been assigned
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
