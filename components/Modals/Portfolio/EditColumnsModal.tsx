import CustomModal from "@/components/Customized/CustomModal"
import SortableCheckboxGroup, { IEditColumn } from "@/components/Others/SortableCheckboxGroup"
import { Divider, ModalProps } from "antd"
import useTranslation from "next-translate/useTranslation"
import React, { useEffect, useState } from "react"

interface EditColumnsModal extends ModalProps {
  columns: IEditColumn[]
  onSave: (cols: IEditColumn[]) => void
}

export default function EditColumnsModal({ columns, onSave, ...props }: EditColumnsModal) {
  const t = useTranslations("")

  const [selectedCols, setSelectedCols] = useState<IEditColumn[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (loading && columns?.length) {
      setSelectedCols(columns)
      setLoading(false)
    }
  }, [columns, loading])

  if (loading) {
    return <></>
  }

  return (
    <CustomModal
      {...props}
      title={false}
      width={400}
      okText={t("Save")}
      onOk={() => {
        onSave(selectedCols)
      }}>
      <div className="text-18 leading-[28px] font-semibold text-[#475467]">
        {t("Customize Table")}
      </div>

      <div className="text-14 mt-[14px] leading-20 text-[#475467]">
        {t(
          "You can rearrange, show, or hide columns by checking/unchecking them. Drag to reorder columns, adjust visibility, and customize the table view to suit your needs."
        )}
      </div>

      <Divider style={{ borderBlockColor: "#E4E7EC" }} />

      <div className="mb-[32px]">
        <SortableCheckboxGroup items={selectedCols} onChange={setSelectedCols} />
      </div>
    </CustomModal>
  )
}
