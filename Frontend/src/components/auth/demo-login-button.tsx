import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { demoLoginMutationFn, wakeServerQueryFn } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

// Only explain the wait when the ping is actually slow (a cold server).
const SLOW_AFTER_MS = 2000;

// Creates a private, pre-filled workspace so visitors can try the app
// without signing up.
const DemoLoginButton = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [slow, setSlow] = useState(false);

  // Start waking the free server as soon as the page opens.
  const { isSuccess: serverReady } = useQuery({
    queryKey: ["server-wake"],
    queryFn: wakeServerQueryFn,
    staleTime: Infinity,
    retry: 2,
  });

  useEffect(() => {
    if (serverReady) return;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [serverReady]);

  const { mutate, isPending } = useMutation({
    mutationFn: demoLoginMutationFn,
  });

  const handleClick = () => {
    if (isPending) return;
    mutate(undefined, {
      onSuccess: async (data) => {
        await queryClient.refetchQueries({ queryKey: ["authUser"] });
        navigate(`/workspace/${data.user.currentWorkspace}`);
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const waking = slow && !serverReady;

  return (
    <div className="flex flex-col gap-1.5">
      <Button
        onClick={handleClick}
        type="button"
        className="w-full"
        disabled={isPending}
      >
        {isPending ? <Loader className="animate-spin" /> : <Sparkles />}
        {isPending
          ? waking
            ? "Waking up the server..."
            : "Setting up your demo..."
          : "Try the demo"}
      </Button>
      <p
        className="text-center text-xs text-muted-foreground"
        aria-live="polite"
      >
        {waking ? (
          <>
            <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-amber-500 align-middle" />
            Waking up the free server. The first visit can take up to a
            minute.
          </>
        ) : slow && serverReady ? (
          <>
            <span className="mr-1.5 inline-block size-1.5 rounded-full bg-green-500 align-middle" />
            Server is ready. No sign-up needed; you get a sample team workspace
            for 24 hours.
          </>
        ) : (
          "No sign-up needed. You get a sample team workspace for 24 hours."
        )}
      </p>
    </div>
  );
};

export default DemoLoginButton;
