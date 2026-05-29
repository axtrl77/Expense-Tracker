<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function index()
    {
        return response()->json(Expense::latest()->get());
    }

    public function store(Request $request)
{
    try {
        $expense = Expense::create([
            'title' => $request->input('title'),
            'amount' => $request->input('amount'),
            'category' => $request->input('category'),
            'date' => $request->input('date'),
            'description' => $request->input('description', ''),
        ]);
        return response()->json($expense, 201);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
}

    public function update(Request $request, $id)
    {
        $expense = Expense::findOrFail($id);
        $expense->update($request->all());
        return response()->json($expense);
    }

    public function destroy($id)
    {
        Expense::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}