import { createHomeStyles } from "@/assets/styles/home.styles";
import { api } from "@/convex/_generated/api";
import useTheme from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, TextInput, TouchableOpacity, View } from "react-native";

const NoteInput = () => {
  const { colors } = useTheme();
  const homeStyles = createHomeStyles(colors);

  const [newNote, setNewNote] = useState("");
  const addNote = useMutation(api.notes.addNote);

  const handleAddNote = async () => {
    if (newNote.trim()) {
        try {
            await addNote({ text: newNote.trim() });
            setNewNote("");
        } catch (error) {
            console.log("Error adding note: ", error)
            Alert.alert("Error", "Failed to add note")
        }
    } 
  };
  return (
    <View style={homeStyles.inputSection}>
      <View style={homeStyles.inputWrapper}>
        <TextInput
          style={homeStyles.input}
          placeholder="What needs to be done?"
          value={newNote}
          onChangeText={setNewNote}
          onSubmitEditing={handleAddNote}
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          onPress={handleAddNote}
          activeOpacity={0.8}
          disabled={!newNote.trim()}
        >
          <LinearGradient
            colors={
              newNote.trim() ? colors.gradients.primary : colors.gradients.muted
            }
            style={[
              homeStyles.addButton,
              !newNote.trim() && homeStyles.addButtonDisabled,
            ]}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default NoteInput;
