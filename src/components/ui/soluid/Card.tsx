import { splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export type CardVariant = "outlined" | "elevated";

export interface CardProps extends CommonProps {
  variant?: CardVariant | undefined;
  children: JSX.Element;
}

export interface CardHeaderProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface CardBodyProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface CardFooterProps {
  class?: string | undefined;
  children: JSX.Element;
}

export function Card(props: CardProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, others] = splitProps(props, ["class", "density", "variant", "children"]);

  return (
    <div
      class={cls("so-card", local.variant === "elevated" && "so-card--elevated", local.class)}
      data-density={local.density}
      {...others}
    >
      {local.children}
    </div>
  );
}

export function CardHeader(props: CardHeaderProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, others] = splitProps(props, ["class", "children"]);

  return (
    <div class={cls("so-card__header", local.class)} {...others}>
      {local.children}
    </div>
  );
}

export function CardBody(props: CardBodyProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, others] = splitProps(props, ["class", "children"]);

  return (
    <div class={cls("so-card__body", local.class)} {...others}>
      {local.children}
    </div>
  );
}

export function CardFooter(props: CardFooterProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, others] = splitProps(props, ["class", "children"]);

  return (
    <div class={cls("so-card__footer", local.class)} {...others}>
      {local.children}
    </div>
  );
}
