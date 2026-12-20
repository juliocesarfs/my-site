import type { ComponentPropsWithoutRef, ElementType } from "react";

type GlassCardProps<T extends ElementType> = {
  readonly as?: T;
} & ComponentPropsWithoutRef<T>;

/**
 * Superfície glass: translucidez com blur, borda sutil e sombra. Sem suporte a
 * `backdrop-filter`, a classe `.glass` cai para um fundo opaco (globals.css).
 */
export function GlassCard<T extends ElementType = "div">({
  as,
  className,
  ...rest
}: GlassCardProps<T>) {
  const Component: ElementType = as ?? "div";
  const classes = className ? `glass glass-card ${className}` : "glass glass-card";
  return <Component className={classes} {...rest} />;
}
