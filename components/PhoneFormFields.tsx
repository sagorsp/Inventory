type PhoneFormProps = {
  defaultValues?: any;
};

export const PhoneFormFields = ({ defaultValues = {} }: PhoneFormProps) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor="imei" className="block text-sm font-medium text-gray-700 mb-1">IMEI</label>
        <input
          type="text"
          name="imei"
          id="imei"
          required
          defaultValue={defaultValues.imei || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., 123456789012345"
          readOnly={!!defaultValues.imei} // Don't allow editing IMEI
        />
      </div>
      <div>
        <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">Model</label>
        <input
          type="text"
          name="model"
          id="model"
          required
          defaultValue={defaultValues.model || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., iPhone 15 Pro"
        />
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor="storage" className="block text-sm font-medium text-gray-700 mb-1">Storage</label>
        <input
          type="text"
          name="storage"
          id="storage"
          defaultValue={defaultValues.storage || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., 256GB"
        />
      </div>
      <div>
        <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-1">Color</label>
        <input
          type="text"
          name="color"
          id="color"
          defaultValue={defaultValues.color || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Natural Titanium"
        />
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label htmlFor="costPrice" className="block text-sm font-medium text-gray-700 mb-1">Cost Price (BDT)</label>
        <input
          type="number"
          name="costPrice"
          id="costPrice"
          required
          min="0"
          step="0.01"
          defaultValue={defaultValues.costPrice || 0}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., 89999"
        />
      </div>
      <div>
        <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700 mb-1">Selling Price (BDT)</label>
        <input
          type="number"
          name="sellingPrice"
          id="sellingPrice"
          required
          min="0"
          step="0.01"
          defaultValue={defaultValues.sellingPrice || 0}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., 99999"
        />
      </div>
       <div>
        <label htmlFor="vendorName" className="block text-sm font-medium text-gray-700 mb-1">Vendor Name</label>
        <input
          type="text"
          name="vendorName"
          id="vendorName"
          defaultValue={defaultValues.vendorName || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Apple BD"
        />
      </div>
    </div>
  </>
);