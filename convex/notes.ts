import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getNotes = query({
    handler: async (ctx) => {
        const notes = await ctx.db.query("notes").order("desc").collect();
        return notes;
    }
})

export const addNote = mutation({
    args: { text: v.string() },
    handler: async (ctx, args) => {
        const noteId = await ctx.db.insert("notes", {
            text: args.text,
            isCompleted: false
        })

        return noteId;
    }
})

export const toggleNote = mutation({
    args: { id: v.id("notes") },
    handler: async (ctx, args) => {
        const note = await ctx.db.get(args.id)
        if (!note) throw new ConvexError("Note not found")

        await ctx.db.patch(args.id, {
            isCompleted: !note.isCompleted
        })
    }
})

export const deleteNote = mutation({
    args: { id: v.id("notes") },
    handler: async (ctx, args) => {
        const note = await ctx.db.get(args.id)
        if (!note) throw new ConvexError("Note not found")

        await ctx.db.delete(args.id)
    }
})

export const updateNote = mutation({
    args: {
        id: v.id("notes"),
        text: v.string()
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, {
            text: args.text
        })
    }
})

export const deleteAllNotes = mutation({
    handler: async (ctx) => {
        const notes = await ctx.db.query("notes").collect()

        for (const note of notes) {
            await ctx.db.delete(note._id)
        }

        return { deletedCount: notes.length }
    }
})
