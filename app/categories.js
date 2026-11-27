// categories.js — the category lists the whole site shares.
// One job: name every income and expense category, its colour and its icon.
export const EXPENSE_CATEGORIES = [
  { id: 'food', name: '餐饮', color: '#e07840', icon: '🍚' },
  { id: 'housing', name: '住房', color: '#5b7fa6', icon: '🏠' },
  { id: 'utilities', name: '水电燃气', color: '#7a9e7e', icon: '💡' },
  { id: 'transport', name: '交通', color: '#8a6fb8', icon: '🚌' },
  { id: 'shopping', name: '购物', color: '#c25e7a', icon: '🛍️' },
  { id: 'daily', name: '日用', color: '#4f9d9d', icon: '🧺' },
  { id: 'education', name: '教育', color: '#b8860b', icon: '📚' },
  { id: 'health', name: '医疗', color: '#d9534f', icon: '💊' },
  { id: 'entertainment', name: '娱乐', color: '#e0a030', icon: '🎬' },
  { id: 'phone', name: '通讯', color: '#5a8a5a', icon: '📱' },
  { id: 'clothing', name: '服饰', color: '#a06b9e', icon: '👕' },
  { id: 'other', name: '其他', color: '#8a8a8a', icon: '🧾' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: '工资', color: '#2f6b4f', icon: '💼' },
  { id: 'bonus', name: '奖金', color: '#b8860b', icon: '🎖️' },
  { id: 'side', name: '兼职', color: '#4f9d9d', icon: '🧑‍💻' },
  { id: 'invest', name: '理财', color: '#5b7fa6', icon: '📈' },
  { id: 'other_income', name: '其他收入', color: '#8a8a8a', icon: '🎁' },
];

export function categoryOf(type, id) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.find((c) => c.id === id) || list[list.length - 1];
}

export function allCategories() {
  return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
}
