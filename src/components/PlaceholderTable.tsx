import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PlaceholderTableProps {
    title: string;
    headers: string[];
    rows?: number;
}

const PlaceholderTable: React.FC<PlaceholderTableProps> = ({ title, headers, rows = 5 }) => {
    const emptyRows = Array.from({ length: rows }, (_, i) => i);

    return (
        <Card className="border-2 border-gray-100 shadow-lg rounded-xl mt-6">
            <CardHeader className="bg-gray-50 dark:bg-gray-900 rounded-t-xl">
                <CardTitle className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
                <Table>
                    <TableHeader className="bg-gray-100 dark:bg-gray-800">
                        <TableRow>
                            {headers.map((header, index) => (
                                <TableHead key={index} className="font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                    {header}
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows > 0 ? (
                            emptyRows.map((i) => (
                                <TableRow key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                    {headers.map((_, j) => (
                                        <TableCell key={j} className="text-sm text-muted-foreground">
                                            Dato {i + 1}-{j + 1}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={headers.length} className="h-16 text-center text-muted-foreground">
                                    Nessun dato disponibile.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

export default PlaceholderTable;