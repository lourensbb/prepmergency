import React from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import CaiusChat from "@/components/CaiusChat";

interface CaiusChatSheetProps {
  trigger?: React.ReactNode;
}

const CaiusChatSheet: React.FC<CaiusChatSheetProps> = ({ trigger }) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        {trigger ?? (
          <Button
            size="lg"
            className="fixed bottom-20 right-4 z-40 rounded-full h-14 w-14 shadow-lg"
            aria-label="Talk to Caius"
          >
            <MessageCircle className="h-6 w-6" />
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="p-0 w-full sm:max-w-md flex flex-col">
        <SheetTitle className="sr-only">Talk to Caius</SheetTitle>
        <CaiusChat variant="compact" className="h-full" />
      </SheetContent>
    </Sheet>
  );
};

export default CaiusChatSheet;
