"use client";

import React, { createContext, useContext, useOptimistic, useTransition } from "react";
import { updateCurrencyPreference } from "@/actions/profile";
import { toast } from "sonner";

interface CurrencyContextType {
  currency: string;
  pending: boolean;
  setCurrency: (currency: string) => void;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: "INR",
  pending: false,
  setCurrency: () => {},
});

export function CurrencyProvider({
  children,
  initialCurrency,
}: {
  children: React.ReactNode;
  initialCurrency: string;
}) {
  const [currency, setOptimistic] = useOptimistic(initialCurrency);
  const [pending, startTransition] = useTransition();
  const setCurrency = (next: string) => {
    if (pending || next === currency) return;
    startTransition(async () => {
      setOptimistic(next);
      try {
        const result = await updateCurrencyPreference(next);
        if (result.error) toast.error(result.error);
        else toast.success('Currency changed to ' + next);
      } catch {
        toast.error('Failed to save currency preference');
      }
    });
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, pending }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
