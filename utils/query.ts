import Categories from "@/data/categories";
import { getPagination } from "@/utils/functions";

export const getOrdersQuery = (query: any, options: any) => {
  const {
    page,
    pageSize,
    filters,
    statFilters,
    priceRange,
    sortColumn,
    sortDirection,
    search,
    categories,
    linkType,
    showLowTrafficProducts,
  } = options;

  const { from, to } = getPagination(page, pageSize);

  query
    .gte("PRICE", priceRange.min)
    .lte("PRICE", priceRange.max)
    .range(from, to);

  for (let i = 0; i < statFilters.length; i++) {
    const { key, min, max } = statFilters[i];
    query.gte(key, min).lte(key, max);
  }

  for (let i = 0; i < filters.length; i++) {
    const { col, search } = filters[i];
    query.textSearch(col, search);
  }

  if (search) {
    query.ilike("DOMAIN", `%${search}%`);
  }

  // Traffic below 100
  if (showLowTrafficProducts) {
    query.lte("TRAFFIC", 100);
  }

  if (sortColumn !== "DEFAULT") {
    query.order(sortColumn, {
      ascending: !(sortDirection === "ASC"),
      nullsFirst: false,
    });
  }
  // } else {
  // query.order("INDEX", { ascending: true });
  // }

  if (categories?.length) {
    let ogArr = [...categories];
    let catArr: string[] = [];

    for (let i = 0; i < Categories.length; i++) {
      const cat = Categories[i];
      if (ogArr?.includes(cat.CATEGORY)) {
        catArr = [...catArr, ...cat.SUB_CATEGORIES, cat.CATEGORY];
        ogArr = ogArr.filter((i) => i !== cat.CATEGORY);
      }
    }

    catArr = [...catArr, ...ogArr];

    let filterString =
      "'Health Conditions' | 'Sleep Disorders' | 'Pain Management' | 'Allergies' | 'Infectious Diseases' | 'Obesity' | 'Ear Nose  Throat' | 'Skin Conditions' | 'Heart  Hypertension' | 'Neurological Conditions' | 'Diabetes' | 'Cancer' | 'Reproductive Health' | 'Womens Health' | 'Nutrition' | 'Special  Restricted Diets' | 'Vitamins  Supplements' | 'Medical Devices  Equipment' | 'Medical Facilities  Services' | 'Physical Therapy' | 'Medical Procedures' | 'Hospitals  Treatment Centers' | 'Doctors Offices' | 'Nursing' | 'Assisted Living  Long Term Care' | 'Oral  Dental Care' | 'Mental Health' | 'Anxiety  Stress' | 'Depression' | 'Health Education  Medical Training' | 'Eyeglasses  Contacts' | 'Pharmacy' | 'Drugs  Medications' | 'Mens Health' | 'Drug  Alcohol Treatment' | 'Steroids  Performance-Enhancing Drugs' | 'Smoking  Smoking Cessation' | 'Health'";

    // for (let j = 0; j < catArr.length; j++) {
    //   const cat = catArr[j];
    //   if (j === 0) {
    //     filterString += `${cat}'`;
    //   } else {
    //     filterString += ` | ${cat}`;
    //   }
    // }

    query.textSearch("CATEGORY", filterString);
  }

  return query;
};
