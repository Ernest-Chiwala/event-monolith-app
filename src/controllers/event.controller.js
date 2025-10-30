"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventController = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
exports.eventController = {
    // Get all approved events
    getEvents: async () => {
        const events = await prisma.event.findMany({
            where: { approved: true },
            include: {
                organizer: {
                    select: {
                        id: true,
                        email: true,
                        role: true
                    }
                },
                rsvps: true
            },
            orderBy: { date: 'asc' }
        });
        return events;
    },
    // Create a new event (Organizers only)
    createEvent: async (body, organizerId) => {
        const event = await prisma.event.create({
            data: {
                title: body.title,
                description: body.description,
                date: new Date(body.date),
                location: body.location,
                organizerId: organizerId
            },
            include: {
                organizer: {
                    select: {
                        id: true,
                        email: true,
                        role: true
                    }
                }
            }
        });
        return event;
    },
    // Update an event (Organizer or Admin only)
    updateEvent: async (eventId, body, userId, userRole) => {
        // Check if user owns the event or is admin
        const event = await prisma.event.findUnique({
            where: { id: eventId }
        });
        if (!event) {
            throw new Error('Event not found');
        }
        if (event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new Error('Not authorized to update this event');
        }
        const updatedEvent = await prisma.event.update({
            where: { id: eventId },
            data: body,
            include: {
                organizer: {
                    select: {
                        id: true,
                        email: true,
                        role: true
                    }
                }
            }
        });
        return updatedEvent;
    },
    // Delete an event (Organizer or Admin only)
    deleteEvent: async (eventId, userId, userRole) => {
        const event = await prisma.event.findUnique({
            where: { id: eventId }
        });
        if (!event) {
            throw new Error('Event not found');
        }
        if (event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new Error('Not authorized to delete this event');
        }
        await prisma.event.delete({
            where: { id: eventId }
        });
        return { message: 'Event deleted successfully' };
    },
    // Approve an event (Admin only)
    approveEvent: async (eventId) => {
        const event = await prisma.event.update({
            where: { id: eventId },
            data: { approved: true },
            include: {
                organizer: {
                    select: {
                        id: true,
                        email: true,
                        role: true
                    }
                }
            }
        });
        return event;
    }
};
//# sourceMappingURL=event.controller.js.map