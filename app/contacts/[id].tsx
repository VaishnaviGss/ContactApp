import { deleteContact, getFullContact } from "@/lib/db";
import { notifyCall, notifyMessage } from "@/lib/notifications";
import { FullContact } from "@/lib/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from "react-native";

export default function ContactDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [contact, setContact] = useState<FullContact | undefined>();
  const [messageText, setMessageText] = useState("Hello");
  const router = useRouter();

  useEffect(() => {
    if (id) getFullContact(id).then(setContact);
  }, [id]);

  if (!contact)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );

  async function shareContact() {
    if (!contact) return;
    const link = `contactapp://contacts/${contact.id}`;
    const body = `${contact.firstName} ${contact.lastName}\n${
      contact.address || ""
    }\n${contact.emails.map((e) => e.email).join(", ")}\n${contact.phones
      .map((p) => p.number)
      .join(", ")}\n${link}`;
    await Share.share({ message: body });
  }

  async function doDelete() {
    if (!contact) return;
    await deleteContact(contact.id);
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {contact.imageUri ? (
        <Image
          source={{ uri: contact.imageUri }}
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            alignSelf: "center",
          }}
        />
      ) : null}
      <Text style={{ fontSize: 22, fontWeight: "600", textAlign: "center" }}>
        {contact.firstName} {contact.lastName}
      </Text>
      {contact.address ? (
        <Text style={{ textAlign: "center" }}>{contact.address}</Text>
      ) : null}
      {contact.dob ? (
        <Text style={{ textAlign: "center", color: "#666" }}>
          DOB: {contact.dob}
        </Text>
      ) : null}
      {contact.anniversary ? (
        <Text style={{ textAlign: "center", color: "#666" }}>
          Anniversary: {contact.anniversary}
        </Text>
      ) : null}
      <View style={{ gap: 4 }}>
        {contact.emails.map((e) => (
          <Text key={e.id}>
            {e.label}: {e.email}
          </Text>
        ))}
        {contact.phones.map((p) => (
          <Text key={p.id}>
            {p.label}: {p.number}
          </Text>
        ))}
      </View>
      <Pressable
        onPress={() => notifyCall(contact.firstName)}
        style={{ padding: 12, backgroundColor: "#007AFF", borderRadius: 8 }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>Call</Text>
      </Pressable>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput
          value={messageText}
          onChangeText={setMessageText}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            padding: 8,
          }}
        />
        <Pressable
          onPress={() => notifyMessage(contact.firstName, messageText)}
          style={{ padding: 12, backgroundColor: "#34C759", borderRadius: 8 }}
        >
          <Text style={{ color: "#fff" }}>Message</Text>
        </Pressable>
      </View>
      <Pressable
        onPress={shareContact}
        style={{ padding: 12, backgroundColor: "#eee", borderRadius: 8 }}
      >
        <Text style={{ textAlign: "center" }}>Share</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push(`/contacts/edit/${contact.id}`)}
        style={{ padding: 12, backgroundColor: "#eee", borderRadius: 8 }}
      >
        <Text style={{ textAlign: "center" }}>Edit</Text>
      </Pressable>
      <Pressable
        onPress={doDelete}
        style={{ padding: 12, backgroundColor: "#ff3b30", borderRadius: 8 }}
      >
        <Text style={{ textAlign: "center", color: "#fff" }}>Delete</Text>
      </Pressable>
    </ScrollView>
  );
}
