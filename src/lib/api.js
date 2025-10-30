import { supabase } from './supabaseClient'

export async function fetchProducts(){
  const { data, error } = await supabase.from('products_with_category')
    .select('*').order('category_name',{ascending:true}).order('name',{ascending:true})
  if(error) throw error; return data
}
export async function fetchTables(){
  const { data, error } = await supabase.from('tables').select('*').order('name')
  if(error) throw error; return data
}
export async function createTable(name){
  const { data, error } = await supabase.from('tables').insert({ name }).select().single()
  if(error) throw error; return data
}
export async function updateTable(id, name){
  const { error } = await supabase.from('tables').update({ name }).eq('id', id)
  if(error) throw error; return true
}
export async function deleteTable(id){
  const { error } = await supabase.from('tables').delete().eq('id', id)
  if(error) throw error; return true
}

export async function fetchCategories(){
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if(error) throw error; return data
}
export async function createCategory(name){
  const { data, error } = await supabase.from('categories').insert({ name }).select().single()
  if(error) throw error; return data
}
export async function updateCategory(id, name){
  const { error } = await supabase.from('categories').update({ name }).eq('id', id)
  if(error) throw error; return true
}
export async function deleteCategory(id){
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if(error) throw error; return true
}

export async function createProduct(payload){
  const { data, error } = await supabase.from('products').insert(payload).select().single()
  if(error) throw error; return data
}
export async function updateProduct(id, payload){
  const { error } = await supabase.from('products').update(payload).eq('id', id)
  if(error) throw error; return true
}
export async function deleteProduct(id){
  const { error } = await supabase.from('products').delete().eq('id', id)
  if(error) throw error; return true
}

// api.js
export async function placeOrder(payload){
  const clean = { ...payload, table_id: Number(String(payload.table_id).replace(':','')) }
  const { data, error } = await supabase.rpc('create_order_with_items', clean)
  if (error) throw error
  return data
}

// ... imports เดิม

export async function fetchKitchenOrders() {
  const { data, error } = await supabase
    .from("orders_view")     // ✅ ต้องชื่อ orders_view
    .select("*")
    .order("order_id", { ascending: true });
  if (error) throw error;
  return data || [];
}


export async function updateOrderStatus(order_id, status){
  const { error } = await supabase.from('orders').update({ status }).eq('id', order_id)
  if (error) throw error
  return true
}

export async function reportDaily(from, to){
  const { data, error } = await supabase.rpc('report_daily', { from_date: from, to_date: to })
  if(error) throw error; return data
}
export async function reportMonthly(year){
  const { data, error } = await supabase.rpc('report_monthly', { y: year })
  if(error) throw error; return data
}


