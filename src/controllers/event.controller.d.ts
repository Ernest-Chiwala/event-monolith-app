export declare const eventController: {
    getEvents: () => Promise<({
        organizer: {
            email: string;
            role: import("@prisma/client").$Enums.UserRole;
            id: string;
        };
        rsvps: {
            userId: string;
            id: string;
            createdAt: Date;
            eventId: string;
            status: import("@prisma/client").$Enums.RSVPStatus;
        }[];
    } & {
        id: string;
        title: string;
        description: string;
        date: Date;
        location: string;
        organizerId: string;
        approved: boolean;
        createdAt: Date;
    })[]>;
    createEvent: (body: {
        title: string;
        description: string;
        date: string;
        location: string;
    }, organizerId: string) => Promise<{
        organizer: {
            email: string;
            role: import("@prisma/client").$Enums.UserRole;
            id: string;
        };
    } & {
        id: string;
        title: string;
        description: string;
        date: Date;
        location: string;
        organizerId: string;
        approved: boolean;
        createdAt: Date;
    }>;
    updateEvent: (eventId: string, body: any, userId: string, userRole: string) => Promise<{
        organizer: {
            email: string;
            role: import("@prisma/client").$Enums.UserRole;
            id: string;
        };
    } & {
        id: string;
        title: string;
        description: string;
        date: Date;
        location: string;
        organizerId: string;
        approved: boolean;
        createdAt: Date;
    }>;
    deleteEvent: (eventId: string, userId: string, userRole: string) => Promise<{
        message: string;
    }>;
    approveEvent: (eventId: string) => Promise<{
        organizer: {
            email: string;
            role: import("@prisma/client").$Enums.UserRole;
            id: string;
        };
    } & {
        id: string;
        title: string;
        description: string;
        date: Date;
        location: string;
        organizerId: string;
        approved: boolean;
        createdAt: Date;
    }>;
};
//# sourceMappingURL=event.controller.d.ts.map