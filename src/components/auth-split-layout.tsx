import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import applicationLogo from "@/assets/logo variants/Logo V2 pry colour.png";
import astronaut from "@/assets/restless_minds 3.png";

/**
 * Sign-in / sign-up layout: the astronaut artwork bleeds in from the left and fades
 * into navy, with the logo and form in the right-hand column. On mobile the artwork
 * sits behind the top of the page and fades into the form below it.
 */
export function AuthSplitLayout({
  children,
  wide = false,
}: {
  children: ReactNode;
  /** Wider form column (sign-up has more fields). */
  wide?: boolean;
}) {
  return (
    <section className={`auth-split${wide ? " auth-split-wide" : ""}`}>
      <figure className="auth-split-art" aria-hidden="true">
        <img src={astronaut} alt="" width={1112} height={834} decoding="async" />
      </figure>
      <div className="auth-split-panel">
        <Link to="/" className="auth-split-logo" aria-label="Innovators Foundry home">
          <img src={applicationLogo} alt="" />
        </Link>
        <div className="auth-split-body">{children}</div>
      </div>
    </section>
  );
}
