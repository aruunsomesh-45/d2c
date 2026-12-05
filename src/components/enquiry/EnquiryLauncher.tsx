"use client";

import React, { useState } from "react";
import { ImmersiveEnquiryForm } from "@/components/enquiry/ImmersiveEnquiryForm";

/** A visible button that opens the mirror enquiry form. Without this the form could never be opened. */
export function EnquiryLauncher() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 min-h-11 rounded-md border border-[#810100] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#810100] hover:bg-[#810100] hover:text-[#EDEBDD]"
      >
        Start a mirror enquiry
      </button>
      <ImmersiveEnquiryForm open={open} onClose={() => setOpen(false)} />
    </>
  );
}
