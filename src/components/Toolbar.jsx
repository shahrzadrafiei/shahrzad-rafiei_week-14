import { useContacts } from "../context/ContactsContext";
import styles from "./Toolbar.module.css";

function Toolbar() {
  const {
    search,
    searchHandler,
    contacts,
    selectMode,
    selectedIds,
    toggleSelectMode,
    selectAllHandler,
    deleteSelectedHandler,
  } = useContacts();

  return (
    <div className={styles.container}>
      <input
        className={styles.search}
        type="text"
        placeholder="جستجو بر اساس نام یا ایمیل"
        value={search}
        onChange={searchHandler}
      />

      {contacts.length > 0 && (
        <div className={styles.buttons}>
          <button onClick={toggleSelectMode}>
            {selectMode ? "انصراف" : "انتخاب"}
          </button>

          {selectMode && (
            <button onClick={selectAllHandler}>انتخاب همه</button>
          )}

          {selectMode && (
            <button
              className={styles.danger}
              disabled={!selectedIds.length}
              onClick={deleteSelectedHandler}
            >
              حذف انتخاب شده‌ها ({selectedIds.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default Toolbar;
