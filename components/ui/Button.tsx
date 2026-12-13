"use client";

import Link from "next/link";
import type { ReactNode, MouseEventHandler } from "react";
import { HoverFill } from "./HoverFill";
import { Arrow, type ArrowDir } from "./Arrow";
import { useBooking } from "@/components/booking/BookingProvider";
import type { GroupId, ServiceId } from "@/content/site";

type Variant = "primary" | "inverse" | "outline" | "gold" | "link";

type Props = {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  /** высота кнопки (по умолчанию 52px) */
  height?: number;
  disabled?: boolean;
  type?: "button" | "submit";
  /** стрелка справа (SVG): по умолчанию up-right у primary/inverse и right у ссылки */
  arrow?: ArrowDir | false;
  arrowLeft?: ArrowDir;
  ariaLabel?: string;
  /** идёт отправка (кнопка остаётся активной) */
  ariaBusy?: boolean;
};

export function Button({
  children,
  variant = "primary",
  href,
  onClick,
  className = "",
  height,
  disabled,
  type = "button",
  arrow,
  arrowLeft,
  ariaLabel,
  ariaBusy,
}: Props) {
  const isLink = variant === "link";
  const arrowDir: ArrowDir | null = arrow === false ? null : (arrow ?? (isLink ? "right" : "up-right"));
  const cls = isLink
    ? `btn-link hover-fill-host ${className}`
    : `btn btn--${variant} ${className}`;
  const style = height ? { height } : undefined;

  const content = isLink ? (
    <>
      {arrowLeft && <Arrow dir={arrowLeft} />}
      <HoverFill>{children}</HoverFill>
      {arrowDir && <Arrow dir={arrowDir} />}
    </>
  ) : (
    <>
      <span>{children}</span>
      {arrowDir && (
        <span className="btn__arrow" aria-hidden="true">
          <Arrow dir={arrowDir} />
        </span>
      )}
    </>
  );

  if (href) {
    const external = /^https?:/.test(href);
    if (href.startsWith("#") || external) {
      return (
        <a
          href={href}
          className={cls}
          style={style}
          onClick={onClick}
          aria-label={ariaLabel}
          {...(external ? { target: "_blank", rel: "noopener" } : {})}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} style={style} onClick={onClick} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={cls}
      style={style}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-busy={ariaBusy || undefined}
    >
      {content}
    </button>
  );
}

/** CTA, открывающая форму записи (можно предвыбрать услугу и группу). */
export function BookButton({
  service,
  group,
  children,
  variant = "primary",
  className,
  height,
  arrow,
}: {
  service?: ServiceId;
  group?: GroupId;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  height?: number;
  arrow?: ArrowDir | false;
}) {
  const { open } = useBooking();
  return (
    <Button variant={variant} className={className} height={height} arrow={arrow} onClick={() => open({ service, group })}>
      {children}
    </Button>
  );
}
