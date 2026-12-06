import { createContext, useContext, useState, useEffect } from "react";

const ContactsContext = createContext(null);

const emptyContact = {
  id: "",
  fullName: "",
  email: "",
  job: "",
  phone: "",
};

const emptyErrors = {
  fullName: "",
  email: "",
  phone: "",
};

const getError = (name, value) => {
  if (name === "fullName" && value.trim().length < 7) {
    return "لطفا حداقل ۷ کاراکتر وارد کنید.";
  }

  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return "لطفا یک ایمیل معتبر وارد کنید.";
  }

  if (name === "phone" && !/^09\d{9}$/.test(value)) {
    return "لطفا یک شماره تلفن معتبر وارد کنید.";
  }

  return "";
};

export function ContactsProvider({ children }) {
  const [contacts, setContacts] = useState([]);
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await fetch("http://localhost:3001/contacts");

        if (!response.ok) {
          throw new Error("دریافت مخاطب‌ها با مشکل مواجه شد.");
        }

        const data = await response.json();

        setContacts(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchContacts();
  }, []);
  const [contact, setContact] = useState(emptyContact);
  const [errors, setErrors] = useState(emptyErrors);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [modal, setModal] = useState(null);
  const [message, setMessage] = useState("");

  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3000);
  };

  const changeHandler = (event) => {
    const { name, value } = event.target;

    setContact((currentContact) => ({
      ...currentContact,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: getError(name, value),
    }));
  };

  const addHandler = () => {
    const newErrors = {
      fullName: getError("fullName", contact.fullName),
      email: getError("email", contact.email),
      phone: getError("phone", contact.phone),
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    setModal({ type: editingId ? "edit" : "add" });
  };

  const editHandler = (id) => {
    const contactToEdit = contacts.find((item) => item.id === id);
    if (!contactToEdit) return;

    setContact({ ...contactToEdit });
    setEditingId(id);
    setErrors(emptyErrors);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditHandler = () => {
    setContact(emptyContact);
    setEditingId(null);
    setErrors(emptyErrors);
  };

  const deleteHandler = (id) => {
    setModal({ type: "delete", id });
  };

  const searchHandler = (event) => {
    setSearch(event.target.value);
    setSelectedIds([]);
  };

  const filteredContacts = contacts.filter((item) => {
    const text = `${item.fullName} ${item.email}`.toLowerCase();
    return text.includes(search.trim().toLowerCase());
  });

  const toggleSelectMode = () => {
    setSelectMode((currentMode) => !currentMode);
    setSelectedIds([]);
  };

  const selectHandler = (id) => {
    setSelectedIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((selectedId) => selectedId !== id)
        : [...currentIds, id],
    );
  };

  const selectAllHandler = () => {
    const ids = filteredContacts.map((item) => item.id);
    const allSelected = ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : ids);
  };

  const deleteSelectedHandler = () => {
    setModal({ type: "deleteSelected" });
  };

  const addContact = async () => {
    try {
      // حذف id خالی از اطلاعات ارسالی
      const { id, ...contactData } = contact;

      const response = await fetch("http://localhost:3001/contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contactData),
      });

      if (!response.ok) {
        const errorDetails = await response.text();
        throw new Error(`خطای سرور: ${response.status} - ${errorDetails}`);
      }

      const newContact = await response.json();

      setContacts((currentContacts) => [...currentContacts, newContact]);

      setContact(emptyContact);
      setErrors(emptyErrors);
      showMessage("مخاطب با موفقیت اضافه شد.");
    } catch (error) {
      console.error("Add Contact Error:", error);
      showMessage("افزودن مخاطب با خطا مواجه شد.");
    }
  };

  const saveContact = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/contacts/${editingId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(contact),
        },
      );

      if (!response.ok) {
        throw new Error("ویرایش مخاطب ناموفق بود.");
      }

      const updatedContact = await response.json();

      setContacts((currentContacts) =>
        currentContacts.map((item) =>
          item.id === editingId ? updatedContact : item,
        ),
      );

      setContact(emptyContact);
      setEditingId(null);
      setErrors(emptyErrors);

      showMessage("مخاطب با موفقیت ویرایش شد.");
    } catch (error) {
      console.error("Edit Contact Error:", error);
      showMessage("ویرایش مخاطب با خطا مواجه شد.");
    }
  };

  const deleteContacts = async (ids) => {
    const responses = await Promise.all(
      ids.map((id) =>
        fetch(`http://localhost:3001/contacts/${id}`, {
          method: "DELETE",
        }),
      ),
    );

    if (responses.some((response) => !response.ok)) {
      throw new Error("حذف مخاطب از سرور ناموفق بود.");
    }

    setContacts((currentContacts) =>
      currentContacts.filter((item) => !ids.includes(item.id)),
    );

    if (ids.includes(editingId)) {
      cancelEditHandler();
    }
  };

  const confirmHandler = async () => {
    if (!modal) return;

    if (modal.type === "add") {
      addContact();
    }

    if (modal.type === "edit") {
      saveContact();
    }

    if (modal.type === "delete") {
      try {
        await deleteContacts([modal.id]);
        showMessage("مخاطب با موفقیت حذف شد.");
      } catch (error) {
        console.error("Delete Contact Error:", error);
        showMessage("حذف مخاطب با خطا مواجه شد.");
        return;
      }
    }

    if (modal.type === "deleteSelected") {
      try {
        await deleteContacts(selectedIds);

        showMessage(`${selectedIds.length} مخاطب با موفقیت حذف شد.`);
        setSelectedIds([]);
        setSelectMode(false);
      } catch (error) {
        console.error("Delete Contacts Error:", error);
        showMessage("حذف مخاطب‌ها با خطا مواجه شد.");
        return;
      }
    }

    setModal(null);
  };

  const modalInfo = {
    add: {
      text: "آیا از افزودن این مخاطب مطمئن هستید؟",
      confirmText: "افزودن",
      danger: false,
    },
    edit: {
      text: "آیا از اعمال تغییرات مطمئن هستید؟",
      confirmText: "اعمال",
      danger: false,
    },
    delete: {
      text: "آیا از حذف این مخاطب مطمئن هستید؟",
      confirmText: "حذف",
      danger: true,
    },
    deleteSelected: {
      text: `شما در حال حذف گروهی ${selectedIds.length} مخاطب هستید! آیا مطمئن هستید؟`,
      confirmText: "حذف",
      danger: true,
    },
  };

  const value = {
    contacts,
    contact,
    errors,
    search,
    editingId,
    selectMode,
    selectedIds,
    modal,
    message,
    filteredContacts,
    modalInfo,
    changeHandler,
    addHandler,
    editHandler,
    cancelEditHandler,
    deleteHandler,
    searchHandler,
    toggleSelectMode,
    selectHandler,
    selectAllHandler,
    deleteSelectedHandler,
    confirmHandler,
    setModal,
    setMessage,
  };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
}

export function useContacts() {
  const context = useContext(ContactsContext);

  if (!context) {
    throw new Error("useContacts باید داخل ContactsProvider استفاده شود.");
  }

  return context;
}
