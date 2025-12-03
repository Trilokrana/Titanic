declare module "psl" {
  export function parse(domain: string): {
    domain: string | null;
    subdomain: string | null;
    tld: string | null;
  } | null;
  export function get(domain: string): string | null;
  export function isValid(domain: string): boolean;
}

