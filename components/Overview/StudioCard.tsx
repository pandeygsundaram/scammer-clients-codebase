import { CheckCircle, MapPin, MessageSquare, Star } from 'lucide-react'
import React from 'react'

const StudioCard = () => {
    return (
        <div className="bg-white rounded-4xl p-6 shadow mb-4 ">
            <div>
                <div className="flex gap-6">
                    <img
                        src="/images/mainphoto.avif"
                        alt="AM Studios"
                        className="w-24 h-24 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1">
                        <div className="lg:flex items-center gap-2 mb-1">
                            <h3 className="text-xl font-semibold text-gray-900">AM Studios</h3>
                            <span className="bg-blue-50 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full border border-blue-200">
                                <CheckCircle className="w-3 h-3 inline mr-1" />
                                VERIFIED
                            </span>
                        </div>

                        <div className="lg:flex items-center gap-4 mb-1">
                            <div className="flex items-center">
                                <div className="items-center justify-center bg-amber-100 border border-gray-300 px-2 flex gap-1 shadow rounded-4xl">
                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 " />
                                    <span className="font-semibold text-gray-900">5</span>
                                </div>

                                <span className="text-gray-600 text-sm">(128 reviews)</span>
                            </div>
                            <div className="flex items-center gap-1 text-gray-600">
                                <MapPin className="w-4 h-4" />
                                <span className="text-sm">Chennai</span>
                            </div>
                        </div>

                        <p className="text-sm text-gray-600 mb-4">Est. 2015 · Response time: &lt; 2 hours</p>

                    </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-gray-600">Integrated For</span>
                    {['Dubbing', 'SFX Design', '5.1 Surround', '7.1 Surround', 'Dolby Atmos'].map((tag) => (
                        <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
            <div className="flex gap-3">
                <button className="flex-1 flex items-center text-xs justify-center gap-2 px-4 py-1 lg:py-2 border-2 border-gray-200 text-gray-900 font-semibold rounded-lg hover:bg-gray-50 transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    Chat with Studio
                </button>
                <button className="flex-1 px-4 py-1 lg:py-2 border-2 border-gray-900 text-gray-900 font-semibold rounded-lg hover:bg-gray-900 hover:text-white transition-colors">
                    View Portfolio
                </button>
            </div>

        </div>

    )
}

export default StudioCard