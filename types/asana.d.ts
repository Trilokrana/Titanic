declare module "asana" {
  export interface Client {
    useAccessToken(token: string): Client;
  }
  export interface ClientStatic {
    create(options?: { defaultHeaders?: Record<string, string> }): Client;
    Client: {
      create(options?: { defaultHeaders?: Record<string, string> }): Client;
    };
  }
  const client: ClientStatic;
  export default client;
}

