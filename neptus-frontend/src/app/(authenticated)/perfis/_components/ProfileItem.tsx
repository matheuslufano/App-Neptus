"use client";

import { User } from "lucide-react";

import { ApiProfile } from "@/types/profile-api-type";

interface ProfileItemProps {
  profile: ApiProfile;
}

export const ProfileItem = ({ profile }: ProfileItemProps) => {
  return (
    <div
      className="flex px-4 py-3 items-center gap-2 border bg-muted rounded-md"
    >
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-medium">{profile.nome}</p>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <User className="h-4 w-4" />
          <span>{profile.usuarios} usuários</span>
        </div>
      </div>
    </div>
  );
};
