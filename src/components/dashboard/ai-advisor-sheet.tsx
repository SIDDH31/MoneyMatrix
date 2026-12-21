'use client';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { BotMessageSquare } from 'lucide-react';
import { ChatInterface } from './chat-interface';

export function AIAdvisorSheet({ inline = false }: { inline?: boolean }) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            aria-label="Ask AI Advisor"
            size="lg"
            className={
              inline
                ? 'mx-4 mb-5 h-11 rounded-xl gap-2 px-4'
                : 'fixed bottom-5 right-5 h-12 rounded-full shadow-lg gap-2 px-4 z-30 lg:hidden'
            }
          />
        }
      >
        <div className="relative flex items-center justify-center">
          <BotMessageSquare className="w-6 h-6 relative z-10" />
        </div>
        <span className="hidden sm:inline font-medium">Ask AI Advisor</span>
      </SheetTrigger>
      <SheetContent className="!w-full sm:!max-w-md p-0 border-l bg-background">
        <SheetHeader className="p-4 border-b sr-only">
          <SheetTitle>AI Financial Advisor</SheetTitle>
        </SheetHeader>
        {/* We use h-full to make the chat interface stretch exactly to the sheet bounds */}
        <div className="h-full min-h-0 pt-12">
          <div className="h-full">
            <ChatInterface />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
