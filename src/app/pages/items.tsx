"use client";

import { Item } from "@/db/schema";
import { useCallback, useEffect } from "react";
import { getItems, editItemGathered } from "../server/functions";
import ItemRow from "../components/itemRow";
import { authClient }  from "../auth/authClient";

import { useSyncedState } from "rwsdk/use-synced-state/client";
import { navigate } from "rwsdk/client";

export default function Items() {
  const [itemsList, setItemsList] = useSyncedState<Item[]>([], "itemsList");

  useEffect(() => {
    const fetchData = async () => {
      const allItems: Item[] = await getItems();
      setItemsList(allItems);
    };

    fetchData();
  }, []);

  const handleGatheredChange = useCallback((itemId: Item["id"], gathered: boolean) => {
    setItemsList((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, gathered } : i))
    );
    
    editItemGathered(itemId, gathered).catch(() => {
      setItemsList((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, gathered: !gathered } : i))
      );
    });
  }, [setItemsList]);

  const signOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          navigate("/auth/login");
        },
      },
    });
  }

  return <>
    <a href="/items/add">Add Item</a>
    {itemsList.map((item) => (
      <ItemRow key={item.id} item={item} onGatheredChange={handleGatheredChange} />
    ))}
    <button onClick={signOut}>Log out</button>
      </>;
};
