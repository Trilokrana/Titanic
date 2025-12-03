declare module "klaviyo-api" {
  export class ApiKeySession {
    constructor(apiKey: string);
  }
  export interface EventCreateQueryV2 {
    data: {
      type: string;
      attributes: {
        properties?: Record<string, any>;
        time?: Date;
        metric?: {
          data: {
            type: string;
            attributes?: {
              name?: string;
            };
          };
        };
        profile?: {
          data: {
            type: string;
            id?: string;
            attributes?: {
              email?: string;
            };
          };
        };
      };
    };
  }
  export class EventsApi {
    constructor(session: ApiKeySession);
    createEvent(event: EventCreateQueryV2): Promise<any>;
  }
}

