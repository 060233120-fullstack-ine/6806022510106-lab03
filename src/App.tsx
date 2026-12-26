// App: component แม่ เก็บข้อมูลและส่งลงไปให้ลูก
//
// CP1 หน้าจอนิ่ง (ยังไม่มี state)
//   - const items = loadItems();
//   - ใส่ <EquipmentList items={items} />
//   - แสดงบรรทัดสรุป "มีอุปกรณ์ 4 รายการ · ว่าง 2" นับที่ว่างด้วย listAvailable(items)
//
// CP2 ยืม คืน ลบ
//   - เปลี่ยน items เป็น useState<Equipment[]>(loadItems)
//   - เขียน handleBorrow, handleReturn, handleRemove
//     แต่ละตัว: เรียกกฎจาก borrowRules.ts ได้ array ใหม่ → setItems → saveItems
//   - ส่งฟังก์ชันลงไปทาง props: onBorrow, onReturn, onRemove
//
// CP3 ฟอร์มและข้อความ error
//   - เพิ่ม state message แล้วแสดงด้วย <p role="alert"> เมื่อมีข้อความ
//   - เขียน handleAdd ส่งให้ <AddForm> คืน true เมื่อเพิ่มสำเร็จ
//   - ครอบด้วย try/catch คำนวณค่าใหม่ให้เสร็จก่อน แล้วค่อย set
//
// CP4 ชื่อแท็บ และซ่อนฟอร์ม
//   1. useEffect ตั้ง document.title เป็น "ว่าง 2 ชิ้น" ตามจำนวนที่ว่าง
//   2. เพิ่ม state open (เริ่มที่ true) กับปุ่ม "ซ่อนฟอร์ม" / "เปิดฟอร์ม"
//      แล้วแสดงฟอร์มด้วย {open && <AddForm ... />}
//   3. หลังเรียนช่วง F: ย้าย useEffect จากข้อ 1 ไปไว้ที่ src/hooks/useDocumentTitle.ts
import { useState } from "react";
import { EquipmentList } from "./components/EquipmentList";
import { AddForm } from "./components/AddForm";
import { loadItems, saveItems } from "./data/store";
import { listAvailable, borrowItem, returnItem, removeItem, addItem } from "./domain/borrowRules";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import type { Equipment } from "./types";

// ผู้ยืมของแอปนี้ ลบ // ข้างหน้าเมื่อเริ่ม CP2
const USER_ID = "ก้อง";

export default function App() {
  const [items, setItems] = useState<Equipment[]>(loadItems)
  const free = listAvailable(items).length
  const [message, setMessage] = useState<String>("")
  const [open, setOpen] = useState<boolean>(true)
  useDocumentTitle(`ว่าง ${free} ชิ้น`) // รับแบบ Object Type

  function handleBorrow(id: number) {
    try {
      const newItems = borrowItem(items, id, USER_ID)
      setItems(newItems)
      saveItems(newItems)
      setMessage("")
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "ผิดพลาด"
      )
    }
  }

  function handleReturn(id: number) {
    const newItems = returnItem(items, id)
    setItems(newItems)
    saveItems(newItems)
    setMessage("")
  }

  function handleRemove(id: number) {
    const newItems = removeItem(items, id)
    setItems(newItems)
    saveItems(newItems)
  }

  function handleAdd(name: string): boolean {
    try {
      const newItems = addItem(items, name)
      setItems(newItems)
      saveItems(newItems)
      setMessage("")
      return true
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "ผิดพลาด"
      )
      return false
    }
  }

  function handleHideOpen() {
    if (open === true) {
      setOpen(false)
    } else {
      setOpen(true)
    }
  }

  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>
      <div style={{ display: "flex", justifyContent: "flex-end", paddingBottom: "5px"}}>
        {open ? <button onClick={handleHideOpen}>ซ่อนฟอร์ม</button> : <button onClick={handleHideOpen}>เปิดฟอร์ม</button>}
      </div>
      {open && <AddForm onAdd={handleAdd} />}
      {message && <p role="alert">{message}</p>}
      {open && <EquipmentList items={items} onBorrow={handleBorrow} onReturn={handleReturn} onRemove={handleRemove} />}
      {open && <span>มีอุปกรณ์ {items.length} รายการ · ว่าง {free}</span>}
    </main>
  );
}
