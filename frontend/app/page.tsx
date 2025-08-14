"use client";
import React, { useEffect, useState } from "react";
import api from "./api";
import toast from "react-hot-toast";
import { match } from "assert";
import {
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  PlusCircle,
  Trash,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

type Transaction = {
  id: string;
  text: string;
  amount: number;
  created_at: string;
};

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [text, setText] = useState<string>("");
  const [amount, setAmount] = useState<number | "">("");
  const [loading, setLoading] = useState<boolean>(false);

  const getTransactions = async () => {
    try {
      const res = await api.get<Transaction[]>("transaction/");
      setTransactions(res.data);
      toast.success("Successfully toasted!");
    } catch (error) {
      console.error("Error fetching transactions:", error);
      toast.error("Failed to fetch transactions");
    }
  };

  const deleteTransaction = async (id : string) =>{
    try{
      await api.delete(`transaction/${id}/`)
      getTransactions()
      toast.success("Transaction deleted successfully!");
    } catch (error) {
      console.error("Error deleting transaction:", error);
      toast.error("Failed to delete transaction");
    }
  }

  const addTransaction = async () =>{
    if(!text || amount === "" || isNaN(Number(amount))){
      toast.error("Please fill in all fields correctly.");
      return
    }
    setLoading(true)
    try{
      const res = await api.post<Transaction>(`transaction/`, {
        text,
        amount: Number(amount),
      })
      getTransactions()
      const modal = document.getElementById("my_modal_3") as HTMLDialogElement
      if(modal) {
        modal.close();}
      toast.success("Transaction is successfully!");
      setText("");
      setAmount("");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed ");
    }finally{
      setLoading(false);
    }
  }

  useEffect(() => {
    getTransactions();
  }, []);

  const amounts = transactions.map((t) => Number(t.amount) || 0);
  const balence = amounts.reduce((acc, item) => acc + item, 0) || 0;
  const income =
    amounts.filter((a) => a > 0).reduce((acc, item) => acc + item, 0) || 0;
  const expense =
    amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0) || 0;

  const ratio =
    income > 0 ? Math.min((Math.abs(expense) / income) * 100, 100) : 0;

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="w-2/3 flex-col gap-4 ">
      <div className="flex justify-between rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
        {/* Solde */}
        <div className="flex flex-col gap-2">
          <div className="badge badge-soft ">
            <Wallet className="h-4 w-4" />
            Your balance
          </div>

          <div className="start-value font-bold">{balence.toFixed(2)} Frs</div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="badge badge-soft badge-success">
            <ArrowUpCircle className="h-4 w-4" />
            Your income
          </div>

          <div className="start-value font-bold">{income.toFixed(2)} Frs</div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="badge badge-soft badge-error">
            <ArrowDownCircle className="h-4 w-4" />
            Your expenses
          </div>

          <div className="start-value font-bold">{expense.toFixed(2)} Frs</div>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5 mt-5">
        <div className="flex justify-between items-center mb-1">
          <div className="badge badge-soft badge-warning gap-1">
            <Activity className="h-4 w-4" />
            Depense VS revenu
          </div>
          <div>{ratio.toFixed(0)} %</div>
        </div>

        <progress
          className="progress progress-warning w-full"
          value={ratio}
          max={100}
        ></progress>
      </div>

      {/* button */}
      {/* You can open the modal using document.getElementById('ID').showModal() method */}
      <button
        className="btn w-full btn-warning"
        onClick={() =>
          (
            document.getElementById("my_modal_3") as HTMLDialogElement
          ).showModal()
        }
      >
        <PlusCircle className="w-4 h-4" />
        Ajouter une transaction
      </button>
      <dialog id="my_modal_3" className="modal backdrop-blur">
        <div className="modal-box">
          <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
              ✕
            </button>
          </form>
          <h3 className="font-bold text-lg">Ajouter une transcation</h3>
          <div className="flex flex-col gap-2 mt-4">
            <div className="flex flex-col gap-2">
              <label className="label">
                Montant (negatif - depense, positif - revenu)
              </label>
              <input
                className="input w-full"
                type="text"
                name="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Entrez le text..."
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="label">
                Montant (negatif - depense, positif - revenu)
              </label>
              <input
                className="input w-full"
                type="number"
                name="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Entrez un montant..."
              />
              <button
              className="w-full btn btn-warning"
              onClick={addTransaction}
              >
                
                <PlusCircle className="w-4 h-4"/>
                Ajouter 
              </button>
            </div>
          </div>
        </div>
      </dialog>

      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100 mt-5">
        <table className="table">
          {/* head */}
          <thead>
            <tr>
              <th>#</th>
              <th>Description</th>
              <th>Montant</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {/* row 1 */}
            {transactions.map((t, index) => (
              <tr key={t.id}>
                <th>{index + 1}</th>
                <td>{t.text}</td>
                <td className="flex gap-2">
                  {t.amount > 0 ? (
                    <TrendingUp className="text-success w-6 h-6" />
                  ) : (
                    <TrendingDown className="text-success w-6 h-6" />
                  )}
                  {t.amount > 0 ? `+${t.amount}` : `${t.amount}`}
                </td>
                <td>{t.created_at ? formatDate(t.created_at) : "N/A"}</td>
                <td>
                  <button
                    className="btn btn-sm btn-error btn-soft"
                    title="Delete transaction"
                    onClick={() => deleteTransaction(t.id)}
                  >
                    <Trash className="" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
