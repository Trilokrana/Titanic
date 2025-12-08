import React, { useEffect, useMemo, useState } from "react";
import { Checkbox, Divider } from "antd";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "react-beautiful-dnd";
import { HolderOutlined } from "@ant-design/icons";
import { arrayMoveImmutable } from "array-move";

export interface IEditColumn {
  label: string;
  value: string; // unique id
  checked: boolean;
}

type TwoLists = { left: IEditColumn[]; right: IEditColumn[] };

interface Props {
  items: IEditColumn[]; // initial full list
  onChange: (flattened: IEditColumn[]) => void; // left then right order
  split?: "halves" | "alternate"; // how to initially split into two lists
  gap?: number; // px gap between columns
}

const splitItems = (
  items: IEditColumn[],
  mode: "halves" | "alternate"
): TwoLists => {
  if (mode === "alternate") {
    const left: IEditColumn[] = [];
    const right: IEditColumn[] = [];
    items.forEach((it, i) => (i % 2 === 0 ? left : right).push(it));
    return { left, right };
  }
  // halves (default)
  const mid = Math.ceil(items.length / 2);
  return { left: items.slice(0, mid), right: items.slice(mid) };
};

const flatten = ({ left, right }: TwoLists) => [...left, ...right];

const GenerateReportSortGrid: React.FC<Props> = ({
  items,
  onChange,
  split = "halves",
  gap = 12,
}) => {
  const initial = useMemo(() => splitItems(items, split), [items, split]);
  const [lists, setLists] = useState<TwoLists>(initial);

  // keep in sync if `items` changes from above
  useEffect(() => setLists(splitItems(items, split)), [items, split]);

  const toggle = (id: string) => {
    setLists((prev) => {
      const mutate = (arr: IEditColumn[]) =>
        arr.map((it) =>
          it.value === id ? { ...it, checked: !it.checked } : it
        );
      const left = mutate(prev.left);
      const right = mutate(prev.right);
      const out = { left, right };
      onChange(flatten(out));
      return out;
    });
  };

  const handleDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    setLists((prev) => {
      const srcList = source.droppableId as keyof TwoLists;
      const dstList = destination.droppableId as keyof TwoLists;

      const copy: TwoLists = {
        left: [...prev.left],
        right: [...prev.right],
      };

      // remove from source
      const [moved] = copy[srcList].splice(source.index, 1);

      // insert into destination
      copy[dstList].splice(destination.index, 0, moved);

      // if reordering within same list, ensure stable move (arrayMove helps, but we already did splice)
      if (srcList === dstList) {
        copy[dstList] = arrayMoveImmutable(
          copy[dstList],
          destination.index,
          destination.index
        );
      }

      onChange(flatten(copy));
      return copy;
    });
  };

  const Column = ({
    id,
    data,
    increament = 0,
  }: {
    id: keyof TwoLists;
    data: IEditColumn[];
    increament?: number;
  }) => (
    <Droppable droppableId={String(id)} isDropDisabled={false}>
      {(provided: any) => (
        <ul
          {...provided.droppableProps}
          ref={provided.innerRef}
          style={{ listStyle: "none", padding: 0, margin: 0, flex: 1 }}
        >
          {data.map((item, index) => (
            <Draggable key={item.value} draggableId={item.value} index={index}>
              {(provided: any, snapshot: any) => (
                <li
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  style={{
                    marginBottom: 8,
                    ...provided.draggableProps.style,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "6px 8px",
                      borderRadius: 6,
                      border: "1px solid #E4E7EC",
                      background: snapshot.isDragging ? "#fff" : "transparent",
                    }}
                  >
                    <Checkbox
                      checked={item.checked}
                      onChange={() => toggle(item.value)}
                      style={{ flex: 1 }}
                    >
                      {/* {index + +increament + 1}. */}
                      {item.label}
                    </Checkbox>
                    <span
                      {...provided.dragHandleProps}
                      style={{
                        display: "inline-flex",
                        paddingLeft: 8,
                        cursor: "grab",
                      }}
                    >
                      <HolderOutlined className="stroke-[#98A2B3]" />
                    </span>
                  </div>
                </li>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </ul>
      )}
    </Droppable>
  );

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-1">
        <Column id="left" data={lists.left} />
        <Divider className="h-auto" type="vertical" />
        <Column id="right" increament={lists.left?.length} data={lists.right} />
      </div>
    </DragDropContext>
  );
};

export default GenerateReportSortGrid;
