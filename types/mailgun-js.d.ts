declare module "mailgun-js" {
  interface MailgunOptions {
    publicApiKey?: string;
    apiKey: string;
    domain: string;
    host?: string;
  }
  interface Mailgun {
    messages(): {
      send(data: any, callback?: (error: any, body: any) => void): Promise<any>;
    };
  }
  function mailgun(options: MailgunOptions): Mailgun;
  export default mailgun;
}

