import ContactsList from "./ContactsList";
import Modal from "./Modal";
import Toast from "./Toast";
import inputs from "../constants/inputs";
import { useContacts } from "../context/ContactsContext";

import styles from "./Contacts.module.css";

function Contacts() {
  const {
    contact,
    errors,
    editingId,
    changeHandler,
    addHandler,
    cancelEditHandler,
    modal,
    setModal,
    confirmHandler,
    modalInfo,
    message,
    setMessage,
  } = useContacts();

  return (
    <div className={styles.container}>
      <div className={styles.form}>
        {inputs.map((input) => (
          <div key={input.name} className={styles.field}>
            <input
              className={errors[input.name] ? styles.invalid : undefined}
              type={input.type}
              placeholder={input.placeholder}
              name={input.name}
              value={contact[input.name]}
              onChange={changeHandler}
            />
            <p className={styles.error}>{errors[input.name]}</p>
          </div>
        ))}

        <button onClick={addHandler}>
          {editingId ? "اعمال تغییرات" : "افزودن مخاطب"}
        </button>

        {editingId && (
          <button className={styles.cancel} onClick={cancelEditHandler}>
            انصراف
          </button>
        )}
      </div>

      <ContactsList />

      {modal && (
        <Modal
          confirmText={modalInfo[modal.type].confirmText}
          danger={modalInfo[modal.type].danger}
          onConfirm={confirmHandler}
          onCancel={() => setModal(null)}
        >
          <p>{modalInfo[modal.type].text}</p>
        </Modal>
      )}

      <Toast message={message} onClose={() => setMessage("")} />
    </div>
  );
}

export default Contacts;
