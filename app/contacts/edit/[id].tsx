import { getFullContact, updateContact } from "@/lib/db";
import { FullContact } from "@/lib/types";
import { useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

export default function EditContact() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [loaded, setLoaded] = useState<FullContact | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [dob, setDob] = useState("");
  const [anniversary, setAnniversary] = useState("");
  const [emails, setEmails] = useState<{ label: string; email: string }[]>([]);
  const [phones, setPhones] = useState<{ label: string; number: string }[]>([]);
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  useEffect(() => {
    if (id)
      getFullContact(id).then((c) => {
        if (c) {
          setLoaded(c);
          setFirstName(c.firstName);
          setLastName(c.lastName);
          setAddress(c.address || "");
          setDob(c.dob || "");
          setAnniversary(c.anniversary || "");
          setEmails(c.emails.map((e) => ({ label: e.label, email: e.email })));
          setPhones(
            c.phones.map((p) => ({ label: p.label, number: p.number }))
          );
          setImageUri(c.imageUri);
        }
      });
  }, [id]);

  async function pickImage() {
    const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (res.granted) {
      const sel = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });
      if (!sel.canceled && sel.assets.length) setImageUri(sel.assets[0].uri);
    }
  }
  async function captureImage() {
    if (!cameraPermission?.granted) {
      const permission = await requestCameraPermission();
      if (!permission.granted) return;
    }
    const sel = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!sel.canceled && sel.assets.length) setImageUri(sel.assets[0].uri);
  }

  function addEmail() {
    setEmails([...emails, { label: "Personal", email: "" }]);
  }
  function updateEmail(i: number, key: "label" | "email", value: string) {
    const copy = [...emails];
    copy[i] = { ...copy[i], [key]: value };
    setEmails(copy);
  }
  function removeEmail(i: number) {
    setEmails(emails.filter((_, idx) => idx !== i));
  }

  function addPhone() {
    setPhones([...phones, { label: "Mobile", number: "" }]);
  }
  function updatePhone(i: number, key: "label" | "number", value: string) {
    const copy = [...phones];
    copy[i] = { ...copy[i], [key]: value };
    setPhones(copy);
  }
  function removePhone(i: number) {
    setPhones(phones.filter((_, idx) => idx !== i));
  }

  async function save() {
    if (!id || !firstName.trim()) return;
    await updateContact(id, {
      firstName,
      lastName,
      address,
      imageUri,
      dob,
      anniversary,
      emails,
      phones,
    });
    router.replace(`/contacts/${id}`);
  }

  if (!loaded)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "600" }}>Edit Contact</Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={{ width: 80, height: 80, borderRadius: 40 }}
          />
        ) : (
          <View
            style={{
              width: 80,
              height: 80,
              backgroundColor: "#ddd",
              borderRadius: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text>Img</Text>
          </View>
        )}
        <View style={{ justifyContent: "space-between" }}>
          <Pressable
            onPress={pickImage}
            style={{ padding: 8, backgroundColor: "#eee", borderRadius: 8 }}
          >
            <Text>Gallery</Text>
          </Pressable>
          <Pressable
            onPress={captureImage}
            style={{ padding: 8, backgroundColor: "#eee", borderRadius: 8 }}
          >
            <Text>Camera</Text>
          </Pressable>
        </View>
      </View>
      <TextInput
        placeholder="First Name"
        value={firstName}
        onChangeText={setFirstName}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 8,
        }}
      />
      <TextInput
        placeholder="Last Name"
        value={lastName}
        onChangeText={setLastName}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 8,
        }}
      />
      <TextInput
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 8,
        }}
      />
      <TextInput
        placeholder="Date of Birth (YYYY-MM-DD)"
        value={dob}
        onChangeText={setDob}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 8,
        }}
      />
      <TextInput
        placeholder="Anniversary (YYYY-MM-DD)"
        value={anniversary}
        onChangeText={setAnniversary}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 8,
        }}
      />
      <Text style={{ fontWeight: "600" }}>Emails</Text>
      {emails.map((e, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8 }}>
          <TextInput
            value={e.label}
            onChangeText={(v) => updateEmail(i, "label", v)}
            placeholder="Label"
            style={{
              flex: 0.4,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              padding: 8,
            }}
          />
          <TextInput
            value={e.email}
            onChangeText={(v) => updateEmail(i, "email", v)}
            placeholder="Email"
            keyboardType="email-address"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              padding: 8,
            }}
          />
          <Pressable
            onPress={() => removeEmail(i)}
            style={{ padding: 8, backgroundColor: "#ff3b30", borderRadius: 8 }}
          >
            <Text style={{ color: "#fff" }}>X</Text>
          </Pressable>
        </View>
      ))}
      <Pressable
        onPress={addEmail}
        style={{ padding: 8, backgroundColor: "#eee", borderRadius: 8 }}
      >
        <Text>Add Email</Text>
      </Pressable>
      <Text style={{ fontWeight: "600" }}>Phones</Text>
      {phones.map((p, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8 }}>
          <TextInput
            value={p.label}
            onChangeText={(v) => updatePhone(i, "label", v)}
            placeholder="Label"
            style={{
              flex: 0.4,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              padding: 8,
            }}
          />
          <TextInput
            value={p.number}
            onChangeText={(v) => updatePhone(i, "number", v)}
            placeholder="Number"
            keyboardType="phone-pad"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              padding: 8,
            }}
          />
          <Pressable
            onPress={() => removePhone(i)}
            style={{ padding: 8, backgroundColor: "#ff3b30", borderRadius: 8 }}
          >
            <Text style={{ color: "#fff" }}>X</Text>
          </Pressable>
        </View>
      ))}
      <Pressable
        onPress={addPhone}
        style={{ padding: 8, backgroundColor: "#eee", borderRadius: 8 }}
      >
        <Text>Add Phone</Text>
      </Pressable>
      <Pressable
        onPress={save}
        style={{ padding: 14, backgroundColor: "#34C759", borderRadius: 8 }}
      >
        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "600" }}>
          Save
        </Text>
      </Pressable>
    </ScrollView>
  );
}
