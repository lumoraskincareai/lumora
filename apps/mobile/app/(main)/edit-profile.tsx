import React, { useState } from "react";
import { View, Pressable, ActivityIndicator, Alert, Platform } from "react-native";
import { Text, TextInput } from "../../components/ui/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Camera, ChevronLeft, ImageIcon } from "lucide-react-native";
import Toast from "react-native-toast-message";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { useAuthStore } from "../../src/store/useAuthStore";
import { removeAvatar, updateMyProfile, uploadAvatar } from "../../src/api/users";
import { Avatar } from "../../components/Avatar";
import { useTheme } from "../../src/theme/ThemeContext";

const PHOTO_SIZE = 96;

// Square crop in the picker; the server shrinks it to 512 px.
const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const { theme } = useTheme();
  // The photo being uploaded, shown under a spinner until the server answers.
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const photoBusy = Boolean(pendingUri) || removing;

  const upload = async (uri: string) => {
    setPendingUri(uri);
    try {
      const { avatarUrl } = await uploadAvatar(uri);
      await updateUser({ avatarUrl });
      Toast.show({ type: "success", text1: "Profile photo updated" });
    } catch (err: any) {
      Toast.show({ type: "error", text1: err.message || "Could not upload your photo" });
    } finally {
      setPendingUri(null);
    }
  };

  const chooseFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Photo access needed", "Allow photo library access in Settings to choose a profile photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (!result.canceled && result.assets[0]) await upload(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Camera access needed", "Allow camera access in Settings to take a profile photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      ...PICKER_OPTIONS,
      cameraType: ImagePicker.CameraType.front,
    });
    if (!result.canceled && result.assets[0]) await upload(result.assets[0].uri);
  };

  const confirmRemove = () => {
    const remove = async () => {
      setRemoving(true);
      try {
        await removeAvatar();
        await updateUser({ avatarUrl: null });
        Toast.show({ type: "success", text1: "Profile photo removed" });
      } catch (err: any) {
        Toast.show({ type: "error", text1: err.message || "Could not remove your photo" });
      } finally {
        setRemoving(false);
      }
    };
    if (Platform.OS === "web") {
      void remove();
      return;
    }
    Alert.alert("Remove profile photo?", "Your initials will show instead.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => void remove() },
    ]);
  };

  const handleSave = async () => {
    if (name.trim().length < 2) {
      Toast.show({
        type: "error",
        text1: "Name must be at least 2 characters",
      });
      return;
    }
    setSaving(true);
    try {
      const updated = await updateMyProfile(name.trim());
      await updateUser({ name: updated.name });
      Toast.show({ type: "success", text1: "Profile updated" });
      router.back();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err.message || "Could not update profile",
      });
    } finally {
      setSaving(false);
    }
  };
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 bg-background p-4"
      style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}
    >
      <Pressable
        onPress={() => router.back()}
        className="flex-row items-center gap-1 mb-5"
      >
        <ChevronLeft size={18} color="#8A7A72" />
        <Text className="text-sm text-muted-foreground">Back</Text>
      </Pressable>

      <Text className="text-2xl font-bold text-foreground mb-1">
        Edit profile
      </Text>
      <Text className="text-sm text-muted-foreground mb-6">
        Update your photo and name below.
      </Text>

      <View className="items-center mb-6">
        <Pressable
          onPress={chooseFromLibrary}
          disabled={photoBusy}
          accessibilityRole="button"
          accessibilityLabel="Change profile photo"
        >
          {pendingUri ? (
            <Image
              source={{ uri: pendingUri }}
              style={{ width: PHOTO_SIZE, height: PHOTO_SIZE, borderRadius: PHOTO_SIZE / 2 }}
              contentFit="cover"
            />
          ) : (
            <Avatar name={user?.name || ""} uri={user?.avatarUrl} size={PHOTO_SIZE} />
          )}
          {photoBusy ? (
            <View
              className="absolute items-center justify-center"
              style={{
                width: PHOTO_SIZE,
                height: PHOTO_SIZE,
                borderRadius: PHOTO_SIZE / 2,
                backgroundColor: "rgba(0,0,0,0.35)",
              }}
            >
              <ActivityIndicator color="#fff" />
            </View>
          ) : (
            <View
              className="absolute items-center justify-center rounded-full"
              style={{
                right: 0,
                bottom: 0,
                width: 30,
                height: 30,
                backgroundColor: theme.primary,
                borderWidth: 2,
                borderColor: theme.background,
              }}
            >
              <Camera size={14} color="#fff" />
            </View>
          )}
        </Pressable>

        <View className="flex-row gap-2 mt-3">
          <Pressable
            onPress={chooseFromLibrary}
            disabled={photoBusy}
            className="flex-row items-center gap-1.5 rounded-full px-3.5 py-1.5"
            style={{ borderWidth: 1, borderColor: theme.border, opacity: photoBusy ? 0.5 : 1 }}
          >
            <ImageIcon size={14} color={theme.foreground} />
            <Text className="text-sm font-medium" style={{ color: theme.foreground }}>
              Choose photo
            </Text>
          </Pressable>
          {Platform.OS !== "web" ? (
            <Pressable
              onPress={takePhoto}
              disabled={photoBusy}
              className="flex-row items-center gap-1.5 rounded-full px-3.5 py-1.5"
              style={{ borderWidth: 1, borderColor: theme.border, opacity: photoBusy ? 0.5 : 1 }}
            >
              <Camera size={14} color={theme.foreground} />
              <Text className="text-sm font-medium" style={{ color: theme.foreground }}>
                Take photo
              </Text>
            </Pressable>
          ) : null}
        </View>

        {user?.avatarUrl ? (
          <Pressable onPress={confirmRemove} disabled={photoBusy} className="mt-2 px-2 py-1">
            <Text className="text-sm" style={{ color: theme.muted }}>
              Remove photo
            </Text>
          </Pressable>
        ) : null}

        <Text className="text-xs text-center mt-2" style={{ color: theme.muted }}>
          Shown on your posts, comments and profile.
        </Text>
      </View>

      <Text className="text-sm font-medium text-foreground mb-1.5">Name</Text>
      <TextInput
        className="border border-border rounded-xl px-3.5 py-3 text-[15px] text-foreground bg-white mb-4"
        placeholder="Your name"
        placeholderTextColor="#8A7A72"
        value={name}
        onChangeText={setName}
      />

      <Text className="text-sm font-medium text-foreground mb-1.5">Email</Text>
      <View className="border border-border rounded-xl px-3.5 py-3 bg-card mb-1">
        <Text className="text-[15px] text-muted-foreground">{user?.email}</Text>
      </View>
      <Text className="text-xs text-muted-foreground mb-6">
        Email can&apos;t be changed yet.
      </Text>

      <Pressable
        onPress={handleSave}
        disabled={saving}
        className={`rounded-xl py-3.5 items-center ${saving ? "bg-primary/50" : "bg-primary"}`}
      >
        <Text className="text-white font-semibold">
          {saving ? "Saving..." : "Save changes"}
        </Text>
      </Pressable>
    </View>
  );
}
