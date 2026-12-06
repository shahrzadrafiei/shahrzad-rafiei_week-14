import ContactItem from "./ContactItem";
import Toolbar from "./Toolbar";
import { useContacts } from "../context/ContactsContext";

import styles from "./ContactsList.module.css";

function ContactsList() {
  const { filteredContacts, contacts } = useContacts();

  const emptyMessage = contacts.length
    ? "مخاطبی یافت نشد!"
    : "هنوز مخاطبی وجود ندارد!";

  return (
    <div className={styles.container}>
      <h3>لیست مخاطبین</h3>
      <Toolbar />

      {filteredContacts.length ? (
        <ul className={styles.contacts}>
          {filteredContacts.map((contact) => (
            <ContactItem key={contact.id} data={contact} />
          ))}
        </ul>
      ) : (
        <p className={styles.message}>{emptyMessage}</p>
      )}
    </div>
  );
}

export default ContactsList;
