import CourierCrudForm, { CrudField } from '@/components/courier-crud-form';
import { formatPeso, localDateTimeInputValue } from '@/lib/utils';

interface ParcelOption {
    id: number;
    tracking_number: string;
    shipping_cost: string;
}

export default function CreateCourierPayment({
    parcels,
    paymentStatuses,
    paymentMethods,
}: {
    parcels: ParcelOption[];
    paymentStatuses: string[];
    paymentMethods: string[];
}) {
    const fields: CrudField[] = [
        { name: 'parcel_id', label: 'Parcel', type: 'select', required: true, options: parcels.map((parcel) => ({ value: String(parcel.id), label: `${parcel.tracking_number} (${formatPeso(parcel.shipping_cost)})` })) },
        { name: 'amount', label: 'Amount (automatic)', type: 'text', required: true, readOnly: true },
        { name: 'payment_status', label: 'Payment status', type: 'select', required: true, options: paymentStatuses.map((status) => ({ value: status, label: status.replaceAll('_', ' ') })) },
        { name: 'payment_method', label: 'Payment method', type: 'select', options: paymentMethods.map((method) => ({ value: method, label: method.replaceAll('_', ' ') })) },
        { name: 'paid_at', label: 'Paid at', type: 'datetime-local', visibleWhen: { payment_status: 'paid' } },
        { name: 'cash_received', label: 'Cash received', type: 'number', step: '0.01', required: true, visibleWhen: { payment_status: 'paid', payment_method: 'cash' } },
        {
            name: 'change_due',
            label: 'Change due',
            type: 'computed',
            visibleWhen: { payment_status: 'paid', payment_method: 'cash' },
            computeValue: (values) => {
                const amount = Number(values.amount);
                const cashReceived = Number(values.cash_received);
                if (!values.cash_received || !Number.isFinite(amount) || !Number.isFinite(cashReceived)) {
                    return 'Enter cash received to calculate change.';
                }

                const difference = cashReceived - amount;
                return difference >= 0 ? formatPeso(difference) : `Short by ${formatPeso(Math.abs(difference))}`;
            },
        },
    ];

    return (
        <CourierCrudForm
            title="Add courier payment"
            resource="Courier payments"
            action={route('courier-payments.store')}
            method="post"
            cancelHref={route('courier-payments.index')}
            values={{ parcel_id: '', amount: '', payment_status: 'pending', payment_method: '', paid_at: '', cash_received: '' }}
            fields={fields}
            onFieldChange={(fieldName, value, setField) => {
                if (fieldName === 'parcel_id') {
                    const selectedParcel = parcels.find((parcel) => String(parcel.id) === value);
                    if (selectedParcel) {
                        setField('amount', selectedParcel.shipping_cost);
                    }
                } else if (fieldName === 'payment_status') {
                    setField('paid_at', value === 'paid' ? localDateTimeInputValue() : '');
                    if (value !== 'paid') {
                        setField('cash_received', '');
                    }
                } else if (fieldName === 'payment_method' && value !== 'cash') {
                    setField('cash_received', '');
                }
            }}
        />
    );
}
