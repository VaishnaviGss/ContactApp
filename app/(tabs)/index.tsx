import { listContacts, subscribeContacts } from "@/lib/db";
import { syncContacts } from "@/lib/sync";
import { Contact } from "@/lib/types";
import { Link, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";

export default function ContactsTab() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"alpha" | "dob" | undefined>("alpha");
  const router = useRouter();

  const load = useCallback(async () => {
    setContacts(await listContacts(search, sort === "dob" ? "dob" : "alpha"));
  }, [search, sort]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => subscribeContacts(load), [load]);

  async function doSync() {
    await syncContacts();
    await load();
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, marginTop: 40 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput
          placeholder="Search"
          value={search}
          onChangeText={setSearch}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            padding: 8,
          }}
        />
        <Pressable
          onPress={() => setSort(sort === "alpha" ? "dob" : "alpha")}
          style={{ padding: 8, backgroundColor: "#eee", borderRadius: 8 }}
        >
          <Text>{sort === "alpha" ? "Sort DOB" : "Sort A-Z"}</Text>
        </Pressable>
        <Pressable
          onPress={doSync}
          style={{ padding: 8, backgroundColor: "#eee", borderRadius: 8 }}
        >
          <Text>Sync</Text>
        </Pressable>
      </View>
      <Pressable
        onPress={() => router.push("/contacts/new")}
        style={{ padding: 12, backgroundColor: "#007AFF", borderRadius: 8 }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>Add Contact</Text>
      </Pressable>
      <FlatList
        data={contacts}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <Link
            href={`/contacts/${item.id}`}
            style={{ padding: 12, borderBottomWidth: 1, borderColor: "#eee" }}
          >
            <Text style={{ fontWeight: "600" }}>
              {item.firstName} {item.lastName}
            </Text>
            {item.dob ? (
              <Text style={{ color: "#666", fontSize: 12 }}>
                DOB: {item.dob}
              </Text>
            ) : null}
          </Link>
        )}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No contacts
          </Text>
        }
      />
    </View>
  );
}
