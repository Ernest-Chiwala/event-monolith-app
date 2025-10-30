export declare const authController: {
    register: (body: {
        email: string;
        password: string;
        role?: string;
    }) => Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            role: import("@prisma/client").$Enums.UserRole;
        };
        token: string;
    }>;
    login: (body: {
        email: string;
        password: string;
    }) => Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            role: import("@prisma/client").$Enums.UserRole;
        };
        token: string;
    }>;
};
//# sourceMappingURL=auth.controller.d.ts.map