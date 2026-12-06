"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

export function EnquiryLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      data-enquiry-link="true"
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          props.target === "_blank"
        )
          return;
        const url = new URL(event.currentTarget.href, window.location.origin);
        if (
          url.origin !== window.location.origin ||
          url.pathname !== "/contact" ||
          !document.getElementById("enquiry")
        )
          return;
        event.preventDefault();
        window.history.replaceState(window.history.state, "", "#enquiry");
        window.dispatchEvent(
          new CustomEvent("zapiboo:enquiry", { detail: Object.fromEntries(url.searchParams) }),
        );
      }}
    />
  );
}
