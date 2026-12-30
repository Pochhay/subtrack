"use client";

import { Button } from "@/components/ui/button";

export function ExportButton() {
  return (
    <Button variant="secondary" onClick={() => (window.location.href = "/api/export")}>
      Export CSV
    </Button>
  );
}
