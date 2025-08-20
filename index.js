    import { createClient } from '@supabase/supabase-js'
    import express from 'express';
    import dotenv from 'dotenv';
    import path from 'path';
    import { fileURLToPath } from 'url';
    import fs from 'fs';
    import { createServer } from "http";
    import { Server } from "socket.io";


    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    dotenv.config({ path: path.join(__dirname, '.env') });
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;
    console.log("SUPABASE_URL:", process.env.SUPABASE_URL);
    console.log("SUPABASE_KEY:", process.env.SUPABASE_KEY ? "Loaded" : "Missing");

    const supabase = createClient(supabaseUrl, supabaseKey)


    const webAppFolder = path.join(__dirname, 'front_end');
    fs.readdir(webAppFolder, (err, files) => {
        if (err) {
            console.error('Error reading Web App folder:', err);
            return;
        }
        console.log('Files in Web App folder:', files);
    });

    const app = express();
    app.use(express.static(webAppFolder));
    const httpServer = createServer(app);
    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {
        console.log('Client connected:', socket.id);

        // ==================== EVENTS ====================
        socket.on("createEvent", async (eventData) => {
            console.log("Received event data:", eventData);
            try {
                const result = await createEvent(eventData);
                if (result) {
                    const events = await fetchEvents();
                    socket.emit("eventsFetched", events);
                    socket.emit("eventCreated", result);
                    console.log("Event created successfully");
                } else {
                    socket.emit("error", { message: "Failed to create event" });
                }
            } catch (error) {
                console.error('Error creating event:', error);
                socket.emit("error", { message: "Failed to create event" });
            }
        });

        socket.on("fetchEvents", async () => {
            try {
                const events = await fetchEvents();
                if (events !== null) {
                    socket.emit("eventsFetched", events);
                    console.log("Events fetched:", events.length);
                } else {
                    socket.emit("error", { message: "Failed to fetch events" });
                }
            } catch (error) {
                console.error('Error fetching events:', error);
                socket.emit("error", { message: "Failed to fetch events" });
            }
        });

        socket.on("deleteEvent", async (eventId) => {
            console.log("Deleting event with ID:", eventId);
            try {
                const result = await deleteEvent(eventId);
                if (result) {
                    // Refresh all data since deleting an event affects related records
                    const [events, registrations, schedule, results, expenses] = await Promise.all([
                        fetchEvents(),
                        fetchRegistrations(),
                        fetchSchedule(),
                        fetchResults(),
                        fetchExpenses()
                    ]);
                    
                    socket.emit("eventsFetched", events);
                    socket.emit("registrationsFetched", registrations);
                    socket.emit("scheduleFetched", schedule);
                    socket.emit("resultsFetched", results);
                    socket.emit("expensesFetched", expenses);
                    socket.emit("eventDeleted", eventId);
                    console.log("Event deleted successfully");
                } else {
                    socket.emit("error", { message: "Failed to delete event" });
                }
            } catch (error) {
                console.error('Error deleting event:', error);
                socket.emit("error", { message: "Failed to delete event" });
            }
        });

        // ==================== PARTICIPANTS ====================
        socket.on("createParticipant", async (participantData) => {
            console.log("Received participant data:", participantData);
            try {
                const result = await createParticipant(participantData);
                if (result) {
                    const participants = await fetchParticipants();
                    socket.emit("participantsFetched", participants);
                    socket.emit("participantCreated", result);
                    console.log("Participant created successfully");
                } else {
                    socket.emit("error", { message: "Failed to create participant" });
                }
            } catch (error) {
                console.error('Error creating participant:', error);
                socket.emit("error", { message: "Failed to create participant" });
            }
        });

        socket.on("fetchParticipants", async () => {
            try {
                const participants = await fetchParticipants();
                if (participants !== null) {
                    socket.emit("participantsFetched", participants);
                    console.log("Participants fetched:", participants.length);
                } else {
                    socket.emit("error", { message: "Failed to fetch participants" });
                }
            } catch (error) {
                console.error('Error fetching participants:', error);
                socket.emit("error", { message: "Failed to fetch participants" });
            }
        });

        socket.on("deleteParticipant", async (participantId) => {
            console.log("Deleting participant with ID:", participantId);
            try {
                const result = await deleteParticipant(participantId);
                if (result) {
                    const [participants, registrations] = await Promise.all([
                        fetchParticipants(),
                        fetchRegistrations()
                    ]);
                    
                    socket.emit("participantsFetched", participants);
                    socket.emit("registrationsFetched", registrations);
                    socket.emit("participantDeleted", participantId);
                    console.log("Participant deleted successfully");
                } else {
                    socket.emit("error", { message: "Failed to delete participant" });
                }
            } catch (error) {
                console.error('Error deleting participant:', error);
                socket.emit("error", { message: "Failed to delete participant" });
            }
        });

        // ==================== REGISTRATIONS ====================
        socket.on("createRegistration", async (registrationData) => {
            console.log("Received registration data:", registrationData);
            try {
                const result = await createRegistration(registrationData);
                if (result) {
                    const registrations = await fetchRegistrations();
                    socket.emit("registrationsFetched", registrations);
                    socket.emit("registrationCreated", result);
                    console.log("Registration created successfully");
                } else {
                    socket.emit("error", { message: "Failed to create registration" });
                }
            } catch (error) {
                console.error('Error creating registration:', error);
                socket.emit("error", { message: "Failed to create registration" });
            }
        });

        socket.on("fetchRegistrations", async () => {
            try {
                const registrations = await fetchRegistrations();
                if (registrations !== null) {
                    socket.emit("registrationsFetched", registrations);
                    console.log("Registrations fetched:", registrations.length);
                } else {
                    socket.emit("error", { message: "Failed to fetch registrations" });
                }
            } catch (error) {
                console.error('Error fetching registrations:', error);
                socket.emit("error", { message: "Failed to fetch registrations" });
            }
        });

        socket.on("deleteRegistration", async (registrationId) => {
            console.log("Deleting registration with ID:", registrationId);
            try {
                const result = await deleteRegistration(registrationId);
                if (result) {
                    const registrations = await fetchRegistrations();
                    socket.emit("registrationsFetched", registrations);
                    socket.emit("registrationDeleted", registrationId);
                    console.log("Registration deleted successfully");
                } else {
                    socket.emit("error", { message: "Failed to delete registration" });
                }
            } catch (error) {
                console.error('Error deleting registration:', error);
                socket.emit("error", { message: "Failed to delete registration" });
            }
        });

        // ==================== SCHEDULE ====================
        socket.on("createSchedule", async (scheduleData) => {
            console.log("Received schedule data:", scheduleData);
            try {
                const result = await createSchedule(scheduleData);
                if (result) {
                    const schedule = await fetchSchedule();
                    socket.emit("scheduleFetched", schedule);
                    socket.emit("scheduleCreated", result);
                    console.log("Schedule item created successfully");
                } else {
                    socket.emit("error", { message: "Failed to create schedule item" });
                }
            } catch (error) {
                console.error('Error creating schedule item:', error);
                socket.emit("error", { message: "Failed to create schedule item" });
            }
        });

        socket.on("fetchSchedule", async () => {
            try {
                const schedule = await fetchSchedule();
                if (schedule !== null) {
                    socket.emit("scheduleFetched", schedule);
                    console.log("Schedule fetched:", schedule.length);
                } else {
                    socket.emit("error", { message: "Failed to fetch schedule" });
                }
            } catch (error) {
                console.error('Error fetching schedule:', error);
                socket.emit("error", { message: "Failed to fetch schedule" });
            }
        });

        socket.on("deleteSchedule", async (scheduleId) => {
            console.log("Deleting schedule item with ID:", scheduleId);
            try {
                const result = await deleteSchedule(scheduleId);
                if (result) {
                    const schedule = await fetchSchedule();
                    socket.emit("scheduleFetched", schedule);
                    socket.emit("scheduleDeleted", scheduleId);
                    console.log("Schedule item deleted successfully");
                } else {
                    socket.emit("error", { message: "Failed to delete schedule item" });
                }
            } catch (error) {
                console.error('Error deleting schedule item:', error);
                socket.emit("error", { message: "Failed to delete schedule item" });
            }
        });

        // ==================== RESULTS ====================
        socket.on("createResult", async (resultData) => {
            console.log("Received result data:", resultData);
            try {
                const result = await createResult(resultData);
                if (result) {
                    const results = await fetchResults();
                    socket.emit("resultsFetched", results);
                    socket.emit("resultCreated", result);
                    console.log("Result created successfully");
                } else {
                    socket.emit("error", { message: "Failed to create result" });
                }
            } catch (error) {
                console.error('Error creating result:', error);
                socket.emit("error", { message: "Failed to create result" });
            }
        });

        socket.on("fetchResults", async () => {
            try {
                const results = await fetchResults();
                if (results !== null) {
                    socket.emit("resultsFetched", results);
                    console.log("Results fetched:", results.length);
                } else {
                    socket.emit("error", { message: "Failed to fetch results" });
                }
            } catch (error) {
                console.error('Error fetching results:', error);
                socket.emit("error", { message: "Failed to fetch results" });
            }
        });

        socket.on("deleteResult", async (resultId) => {
            console.log("Deleting result with ID:", resultId);
            try {
                const result = await deleteResult(resultId);
                if (result) {
                    const results = await fetchResults();
                    socket.emit("resultsFetched", results);
                    socket.emit("resultDeleted", resultId);
                    console.log("Result deleted successfully");
                } else {
                    socket.emit("error", { message: "Failed to delete result" });
                }
            } catch (error) {
                console.error('Error deleting result:', error);
                socket.emit("error", { message: "Failed to delete result" });
            }
        });

        // ==================== EXPENSES ====================
        socket.on("createExpense", async (expenseData) => {
            console.log("Received expense data:", expenseData);
            try {
                const result = await createExpense(expenseData);
                if (result) {
                    const expenses = await fetchExpenses();
                    socket.emit("expensesFetched", expenses);
                    socket.emit("expenseCreated", result);
                    console.log("Expense created successfully");
                } else {
                    socket.emit("error", { message: "Failed to create expense" });
                }
            } catch (error) {
                console.error('Error creating expense:', error);
                socket.emit("error", { message: "Failed to create expense" });
            }
        });

        socket.on("fetchExpenses", async () => {
            try {
                const expenses = await fetchExpenses();
                if (expenses !== null) {
                    socket.emit("expensesFetched", expenses);
                    console.log("Expenses fetched:", expenses.length);
                } else {
                    socket.emit("error", { message: "Failed to fetch expenses" });
                }
            } catch (error) {
                console.error('Error fetching expenses:', error);
                socket.emit("error", { message: "Failed to fetch expenses" });
            }
        });

        socket.on("deleteExpense", async (expenseId) => {
            console.log("Deleting expense with ID:", expenseId);
            try {
                const result = await deleteExpense(expenseId);
                if (result) {
                    const expenses = await fetchExpenses();
                    socket.emit("expensesFetched", expenses);
                    socket.emit("expenseDeleted", expenseId);
                    console.log("Expense deleted successfully");
                } else {
                    socket.emit("error", { message: "Failed to delete expense" });
                }
            } catch (error) {
                console.error('Error deleting expense:', error);
                socket.emit("error", { message: "Failed to delete expense" });
            }
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    // ==================== DATABASE FUNCTIONS ====================

    // EVENTS
    async function createEvent(eventData) {
        const { data, error } = await supabase
            .from('events')
            .insert([eventData])
            .select(); // This ensures we get the inserted data back
        
        if (error) {
            console.error('Error inserting event:', error);
            return null;
        }
        console.log('Inserted event data:', data);
        return data[0];
    }

    async function fetchEvents() {
        const { data, error } = await supabase.from('events').select('*');
        if (error) {
            console.error('Error fetching events:', error);
            return null;
        }
        return data || [];
    }

    async function deleteEvent(eventId) {
        // First delete related records (cascade delete)
        const tables = ['registrations', 'schedule', 'results', 'expenses'];
        
        for (const table of tables) {
            const { error } = await supabase
                .from(table)
                .delete()
                .eq('event_id', eventId);
            
            if (error) {
                console.error(`Error deleting ${table} for event ${eventId}:`, error);
            }
        }
        
        // Then delete the event itself
        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', eventId);
        
        if (error) {
            console.error('Error deleting event:', error);
            return false;
        }

         const { data: resetData, error: resetError } = await supabase.rpc('reset_event_id_seq');
    if (resetError) {
        console.error('Error resetting events_id_seq:', resetError);
    } else {
        console.log('Sequence reset result:', resetData);
    }
        return true;
    }

    // PARTICIPANTS
    async function createParticipant(participantData) {
        const { data, error } = await supabase
            .from('participants')
            .insert([participantData])
            .select();
        
        if (error) {
            console.error('Error inserting participant:', error);
            return null;
        }
        return data[0];
    }

    async function fetchParticipants() {
        const { data, error } = await supabase.from('participants').select('*');
        if (error) {
            console.error('Error fetching participants:', error);
            return null;
        }
        return data || [];
    }

    async function deleteParticipant(participantId) {
        // First delete related registrations
        const { error: regError } = await supabase
            .from('registrations')
            .delete()
            .eq('participant_id', participantId);
        
        if (regError) {
            console.error('Error deleting registrations for participant:', regError);
        }
        
        // Then delete the participant
        const { error } = await supabase
            .from('participants')
            .delete()
            .eq('id', participantId);
        
        if (error) {
            console.error('Error deleting participant:', error);
            return false;
        }
        return true;
    }

    // REGISTRATIONS
    async function createRegistration(registrationData) {
        const { data, error } = await supabase
            .from('registrations')
            .insert([registrationData])
            .select();
        
        if (error) {
            console.error('Error inserting registration:', error);
            return null;
        }
        return data[0];
    }

    async function fetchRegistrations() {
        const { data, error } = await supabase.from('registrations').select('*');
        if (error) {
            console.error('Error fetching registrations:', error);
            return null;
        }
        return data || [];
    }

    async function deleteRegistration(registrationId) {
        const { error } = await supabase
            .from('registrations')
            .delete()
            .eq('id', registrationId);
        
        if (error) {
            console.error('Error deleting registration:', error);
            return false;
        }
        return true;
    }

    // SCHEDULE
    async function createSchedule(scheduleData) {
        const { data, error } = await supabase
            .from('schedule')
            .insert([scheduleData])
            .select();
        
        if (error) {
            console.error('Error inserting schedule item:', error);
            return null;
        }
        return data[0];
    }

    async function fetchSchedule() {
        const { data, error } = await supabase.from('schedule').select('*');
        if (error) {
            console.error('Error fetching schedule:', error);
            return null;
        }
        return data || [];
    }

    async function deleteSchedule(scheduleId) {
        const { error } = await supabase
            .from('schedule')
            .delete()
            .eq('id', scheduleId);
        
        if (error) {
            console.error('Error deleting schedule item:', error);
            return false;
        }
        return true;
    }

    // RESULTS
    async function createResult(resultData) {
        const { data, error } = await supabase
            .from('results')
            .insert([resultData])
            .select();
        
        if (error) {
            console.error('Error inserting result:', error);
            return null;
        }
        return data[0];
    }

    async function fetchResults() {
        const { data, error } = await supabase.from('results').select('*');
        if (error) {
            console.error('Error fetching results:', error);
            return null;
        }
        return data || [];
    }

    async function deleteResult(resultId) {
        const { error } = await supabase
            .from('results')
            .delete()
            .eq('id', resultId);
        
        if (error) {
            console.error('Error deleting result:', error);
            return false;
        }
        return true;
    }

    // EXPENSES
    async function createExpense(expenseData) {
        const { data, error } = await supabase
            .from('expenses')
            .insert([expenseData])
            .select();
        
        if (error) {
            console.error('Error inserting expense:', error);
            return null;
        }
        return data[0];
    }

    async function fetchExpenses() {
        const { data, error } = await supabase.from('expenses').select('*');
        if (error) {
            console.error('Error fetching expenses:', error);
            return null;
        }
        return data || [];
    }

    async function deleteExpense(expenseId) {
        const { error } = await supabase
            .from('expenses')
            .delete()
            .eq('id', expenseId);
        
        if (error) {
            console.error('Error deleting expense:', error);
            return false;
        }
        return true;
    }

    httpServer.listen(3000, () => {
        console.log('Server listening on port 3000');
    });