import React, { useState, useEffect } from "react";
import { Checkbox } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { HolderOutlined } from "@ant-design/icons";
import { arrayMoveImmutable } from "array-move";

export interface IEditColumn {
  label: string;
  value: string;
  checked: boolean;
}

interface SortableCheckboxGroupProps {
  items: IEditColumn[];
  onChange: (sortedItems: IEditColumn[]) => void;
}

const SortableCheckboxGroup: React.FC<SortableCheckboxGroupProps> = ({
  items,
  onChange,
}) => {
  const [sortedItems, setSortedItems] = useState<IEditColumn[]>(items);

  useEffect(() => {
    // Initialize the sorted items based on the items prop
    setSortedItems(items);
  }, [items]);

  const handleCheck = (value: string) => {
    const newSortedItems = sortedItems.map((item) =>
      item.value === value ? { ...item, checked: !item.checked } : item
    );
    setSortedItems(newSortedItems);
    onChange(newSortedItems);
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) {
      return;
    }
    const newSortedItems = arrayMoveImmutable(
      sortedItems,
      result.source.index,
      result.destination.index
    );
    setSortedItems(newSortedItems);
    onChange(newSortedItems);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="checkbox-group">
        {(provided: any) => (
          <ul
            {...provided.droppableProps}
            ref={provided.innerRef}
            style={{ listStyle: "none", padding: 0, margin: 0 }}
          >
            {sortedItems.map((item, index) => (
              <Draggable
                key={item.value}
                draggableId={item.value}
                index={index}
              >
                {(provided: any) => (
                  <li
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "5px 0",
                      ...provided.draggableProps.style,
                    }}
                  >
                    <Checkbox
                      value={item.value}
                      checked={item.checked}
                      onChange={() => handleCheck(item.value)}
                      style={{ flex: 1 }}
                    >
                      {item.label}
                    </Checkbox>
                    <HolderOutlined
                      style={{ cursor: "grab", paddingLeft: 10 }}
                      className="stroke-[#98A2B3]"
                    />
                  </li>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default SortableCheckboxGroup;
