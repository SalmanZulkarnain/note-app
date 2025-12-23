import { createHomeStyles } from "@/assets/styles/home.styles";
import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import LoadingSpinner from "@/components/LoadingSpinner";
import NoteInput from "@/components/NoteInput";
import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import useTheme from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
  Alert,
  FlatList,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Note = Doc<"notes">;

export default function Index() {
  const { colors } = useTheme();
  const homeStyles = createHomeStyles(colors);
  const [editingId, setEditingId] = useState<Id<"notes"> | null>(null);
  const [editText, setEditText] = useState("");

  const notes = useQuery(api.notes.getNotes);
  const toggleNote = useMutation(api.notes.toggleNote);
  const deleteNote = useMutation(api.notes.deleteNote);
  const editNote = useMutation(api.notes.updateNote);

  const handleToggleNote = async (id: Id<"notes">) => {
    try {
      await toggleNote({ id });
    } catch (error) {
      console.log("Error toggling note: ", error);
      Alert.alert("Error", "Failed to toggle note");
    }
  };

  const handleDeleteNote = async (id: Id<"notes">) => {
    try {
      Alert.alert("Delete Note", "Are you sure want to delete this note?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteNote({ id }),
        },
      ]);
    } catch (error) {
      console.log("Error toggling note: ", error);
      Alert.alert("Error", "Failed to toggle note");
    }
  };

  const handleEditNote = (note: Note) => {
    setEditingId(note._id);
    setEditText(note.text);
  };

  const handleSaveEdit = async () => {
    if (editingId) {
      try {
        await editNote({ id: editingId, text: editText.trim() });
        setEditingId(null);
        setEditText("");
      } catch (error) {
        console.log("Error to update note: ", error);
        Alert.alert("Error", "Failed to update note");
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const isLoading = notes === undefined;

  const renderNoteItem = ({ item }: { item: Note }) => {
    const isEditing = editingId === item._id;
    return (
      <View style={homeStyles.todoItemWrapper}>
        <LinearGradient
          colors={colors.gradients.surface}
          style={homeStyles.todoItem}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <TouchableOpacity
            style={homeStyles.checkbox}
            activeOpacity={0.7}
            onPress={() => handleToggleNote(item._id)}
          >
            <LinearGradient
              colors={
                item.isCompleted
                  ? colors.gradients.success
                  : colors.gradients.muted
              }
              style={[
                homeStyles.checkboxInner,
                {
                  borderColor: item.isCompleted ? "transparent" : colors.border,
                },
              ]}
            >
              {item.isCompleted && (
                <Ionicons name="checkmark" size={18} color="#fff" />
              )}
            </LinearGradient>
          </TouchableOpacity>
          {isEditing ? (
            <View style={homeStyles.editContainer}>
              <TextInput
                style={homeStyles.editInput}
                value={editText}
                onChangeText={setEditText}
                autoFocus
                placeholder="Edit your note..."
                placeholderTextColor={colors.textMuted}
              />
              <View style={homeStyles.editButtons}>
                {/* Edit Button */}
                <TouchableOpacity onPress={handleSaveEdit} activeOpacity={0.8}>
                  <LinearGradient
                    colors={colors.gradients.success}
                    style={homeStyles.editButton}
                  >
                    <Ionicons name="checkmark" size={14} color="#fff" />
                    <Text style={homeStyles.editButtonText}>Save</Text>
                  </LinearGradient>
                </TouchableOpacity>
                {/* Delete Button */}
                <TouchableOpacity
                  onPress={handleCancelEdit}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={colors.gradients.empty}
                    style={homeStyles.editButton}
                  >
                    <Ionicons name="close" size={14} color="#fff" />
                    <Text style={homeStyles.editButtonText}>Cancel</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={homeStyles.todoTextContainer}>
              <Text
                style={[
                  homeStyles.todoText,
                  item.isCompleted && {
                    textDecorationLine: "line-through",
                    color: colors.textMuted,
                    opacity: 0.6,
                  },
                ]}
              >
                {item.text}
              </Text>

              <View style={homeStyles.todoActions}>
                {/* Edit Button */}
                <TouchableOpacity
                  onPress={() => handleEditNote(item)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={colors.gradients.warning}
                    style={homeStyles.actionButton}
                  >
                    <Ionicons name="pencil" size={14} color="#fff"></Ionicons>
                  </LinearGradient>
                </TouchableOpacity>
                {/* Delete Button */}
                <TouchableOpacity
                  onPress={() => handleDeleteNote(item._id)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={colors.gradients.danger}
                    style={homeStyles.actionButton}
                  >
                    <Ionicons name="trash" size={14} color="#fff"></Ionicons>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </LinearGradient>
      </View>
    );
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <LinearGradient
      colors={colors.gradients.background}
      style={homeStyles.container}
    >
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={homeStyles.safeArea}>
        <Header />

        <NoteInput />

        <FlatList
          data={notes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item._id}
          style={homeStyles.todoList}
          contentContainerStyle={homeStyles.todoListContent}
          ListEmptyComponent={<EmptyState />}
          // showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}
