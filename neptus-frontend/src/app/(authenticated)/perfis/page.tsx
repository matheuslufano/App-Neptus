"use client";

import { useEffect, useRef } from "react";

import LoadingSpinner from "@/components/LoadingSpinner";
import { OnlineGuard } from "@/components/OnlineGuard";
import PageHeader from "@/components/PageHeader";
import { useProfiles } from "@/hooks/useProfiles";

import { ProfileItem } from "./_components/ProfileItem";

const PerfisPage = () => {
  const {
    profiles,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useProfiles();

  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(loadMoreRef.current);

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <OnlineGuard>
        <main className="space-y-5">
          <PageHeader
            title="Gerenciamento de Perfis"
            description="Gerencie os perfis de acesso do sistema"
          />
          <div className="flex justify-center">
            <LoadingSpinner />
          </div>
        </main>
      </OnlineGuard>
    );
  }

  return (
    <OnlineGuard>
      <main className="space-y-5">
        <PageHeader
          title="Gerenciamento de Perfis"
          description="Gerencie os perfis de acesso do sistema"
        />

        <p className="text-sm text-muted-foreground">
          Os perfis disponíveis são definidos pela API local e não podem ser editados nesta tela.
        </p>

        <h2 className="text-lg font-semibold">
          Perfis salvos ({profiles.length})
        </h2>

        {profiles.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            Nenhum perfil cadastrado.
          </p>
        ) : (
          <>
            <div className="space-y-3">
              {profiles.map((profile) => (
                <ProfileItem
                  key={profile.id}
                  profile={profile}
                />
              ))}
            </div>

            <div
              ref={loadMoreRef}
              className="h-10 flex items-center justify-center"
            >
              {isFetchingNextPage && <LoadingSpinner />}
            </div>
          </>
        )}

      </main>
    </OnlineGuard>
  );
};

export default PerfisPage;
