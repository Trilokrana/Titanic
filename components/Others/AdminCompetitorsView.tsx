import React, { useEffect, useState } from "react";
import Axios from "@/utils/axios";
import { Empty, message } from "antd";
import Spinner from "@/components/Customized/Spinner";
interface Props {
  domain: string;
}

const AdminCompetitorsView: React.FC<Props> = ({ domain }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [competitors, setCompetitors] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/portfolio/domain/get-competitors-data",
        {
          domain,
        }
      );
      setCompetitors(res.data.COMPETITOR_PRICES);
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading) {
      fetchData();
    }
  }, [loading]);

  return (
    <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
      <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
        <div className="flex gap-1 max-md:flex-wrap">
          <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
            Competitors
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-[280px] w-full flex justify-center items-center">
          <Spinner />
        </div>
      ) : !competitors.length ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <>
          <div className="relative overflow-x-auto px-6 py-6 border-t">
            <table className="w-full border">
              <thead>
                <tr className="text-left border-b">
                  <th className="px-4 py-2">Competitor</th>
                  <th className="px-4 py-2">Price</th>
                </tr>
              </thead>
              <tbody>
                {competitors?.map((item, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2">{item.COMPETITOR}</td>
                    <td className="px-4 py-2">
                      {item?.PRICE ? `${item?.PRICE} €` : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminCompetitorsView;
